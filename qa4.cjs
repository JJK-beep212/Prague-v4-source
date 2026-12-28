const {chromium}=require('playwright-core')
;(async()=>{let b=await chromium.launch({channel:'msedge'});try{
let page=await b.newPage({viewport:{width:1152,height:720}});page.on('pageerror',console.error);page.on('console',m=>console.log(m.text().slice(0,200)))
await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
await page.goto(require('url').pathToFileURL(require('path').resolve('debug.html')).href)
await page.waitForSelector('canvas:nth-of-type(2)',{state:'attached'})

let shot=async name=>{await page.evaluate(()=>test.display(.08));await page.screenshot({path:name+'.jpg'})}
console.log(await page.evaluate(()=>{
 let {step,tele,display,traffic}=test
 window.go=(n)=>{for(let i=0;i<n;i++)step(1/60)}
 go(65);display(.06)
 return traffic.map(v=>[v.x.toFixed(1),v.z.toFixed(1),v.wheels.length])
}))
await shot('open')
for(let [id,x,z,cam] of [[1,-5.9,8.53,2.23],[2,5.9,8.53,4.23],[0,4,18,-1.97]]){
 console.log(await page.evaluate(([id,x,z,cam])=>{test.tele(x,z,cam);test.wear(id);go(5);test.display(.08);return [test.p.outfit, test.p.model.children.length]},[id,x,z,cam]))
 await shot('role'+id)
}
console.log(await page.evaluate(()=>{
 let {traffic,actors,reset,p,carGap,step,lap}=test
 reset();let min=Infinity,stops=0,travel=Array(8).fill(0)
 for(let i=0;i<3300;i++){
 let s=traffic.map(v=>v.s);step(1/60)
 traffic.forEach((v,j)=>{travel[j]+=(v.s-s[j]+lap)%lap;for(let a of actors)min=Math.min(min,carGap(v,a.x,a.z))})
 }
 reset();test.tele(0,22.45);go(720);stops=traffic.filter(v=>v.speed<.1).length
 return {travel,min,stops}
}))
}finally{await b.close()}})()

