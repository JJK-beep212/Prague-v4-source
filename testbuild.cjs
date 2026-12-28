const fs=require('fs')
let game=fs.readFileSync('game.js','utf8')
fs.writeFileSync('testgame.js',game.replace('reset();let prev=',`window.test={traffic,carGap,wear,lockers,change,actors,lap,p,folk,cops,gate,free,obstacles,clear,inspect,reset,step,display,keys,near,tele:(x,z,r=0)=>{p.x=camX=x;p.z=camZ=z;yaw=mouseYaw=r},info:()=>[t,heat,alarm,loot,target?.i,stage,charge,ended,message,watch,seen,blended]};reset();let prev=`))
eval(fs.readFileSync('build.cjs','utf8').replace('game.js','testgame.js').replace('Prague-v4.html','debug.html').replace("const fs=require('fs'),es","const es"))

