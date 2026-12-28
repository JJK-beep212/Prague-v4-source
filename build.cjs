const fs=require('fs'),es=require('esbuild')
let data={textures:require('./textures.json')}
for(let n of [...fs.readdirSync('.').filter(x=>x.endsWith('.packed')&&!['walker.packed','dog-walker.packed','hiker.packed'].includes(x)),'rigs.dat','clouds.jpg','Diffuse.jpg','nor_gl.jpg','wall.jpg'])data[n]=fs.readFileSync(n).toString('base64')
const js=es.buildSync({entryPoints:['game.js'],bundle:true,minify:true,write:false,legalComments:'inline',target:'es2022'}).outputFiles[0].text
fs.writeFileSync(process.argv[2]||'Prague-v4.html',fs.readFileSync('page.html','utf8').replace('/*BUNDLE*/',()=> '/*'+fs.readFileSync('LICENSES.txt','utf8')+'*/\nconst assets='+JSON.stringify(data)+';\n'+js.replaceAll('</script','<\\/script')))
