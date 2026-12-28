import * as T from 'three'
const $=s=>document.querySelector(s),pi=Math.PI,tau=pi*2,clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
let seed=127;const rnd=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rnd()*a.length)]
const scene=new T.Scene,camera=new T.PerspectiveCamera(59,1,.1,160),renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.35,devicePixelRatio,1680/innerWidth));renderer.setSize(innerWidth,innerHeight)};onresize()
scene.background=new T.Color(0x95d9f7);scene.fog=new T.FogExp2(0xffebce,.013)
scene.add(new T.HemisphereLight(0xadd6ff,0xffdbbd,.92))
let sun=new T.DirectionalLight(0xffddab,4.1);sun.position.set(-35,34,-12);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-41,right:41,top:43,bottom:-43,near:.1,far:119});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035;sun.shadow.bias=-.00018;scene.add(sun)
const geo={b:new T.BoxGeometry(),c:new T.CylinderGeometry(.5,.5,1,16),s:new T.DodecahedronGeometry(.5,0),r:new T.ConeGeometry(.5,1,8),a:new T.CylinderGeometry(.5,.5,1,32),p:new T.ConeGeometry(.707,1,4)}
const mat=new T.MeshStandardMaterial({roughness:.88,flatShading:true}),tmp=new T.Object3D,color=new T.Color()
let parts={}
function put(type,x,y,z,w,h,d,col,rx=0,ry=0,rz=0){
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix()
 ;(parts[type]??=[]).push([tmp.matrix.clone(),col])
}
const box=(...a)=>put('b',...a),cyl=(...a)=>put('c',...a),ball=(...a)=>put('s',...a),cone=(...a)=>put('r',...a)
function bake(){
 for(let [k,list] of Object.entries(parts)){
 let m=new T.InstancedMesh(geo[k],mat,list.length);list.forEach(([a,b],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,color.set(b))});m.receiveShadow=m.castShadow=true;scene.add(m)
 }parts={}
}
function texture(size,draw){let c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
async function start(){
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const loadModel=name=>loader.parseAsync(Uint8Array.from(atob(assets[name+'.packed']),c=>c.charCodeAt(0)).buffer,'')
const loadMap=name=>new T.TextureLoader().loadAsync('data:image/jpeg;base64,'+assets[name+'.jpg'])
const [tree,pavement,normal,wall]=await Promise.all(['plane-tree'].map(loadModel).concat(['Diffuse','nor_gl','wall'].map(loadMap)))
for(let tex of [pavement,normal,wall]){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(21,21);tex.anisotropy=8}
pavement.colorSpace=T.SRGBColorSpace
wall.repeat.set(2,3)
mat.map=wall;mat.color.setScalar(1.6)
scene.fog=new T.FogExp2(0xffead4,.012)
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1
const props=['hatchback','family-sedan','police-car','delivery-van','park-bench','city-street-lamp','bakers-awning-stall','concrete-planter']
const [sky,...models]=await Promise.all([loadMap('clouds'),...props.map(loadModel)])
sky.colorSpace=T.SRGBColorSpace;sky.mapping=T.EquirectangularReflectionMapping
scene.background=sky;scene.environment=sky;scene.environmentIntensity=.48;scene.backgroundIntensity=1.13
function prop(id,x,z,angle,size,vertical=false){
 let mesh=models[id].scene.clone(),bbox=new T.Box3().setFromObject(mesh),s=bbox.getSize(new T.Vector3())
 mesh.scale.multiplyScalar(size/(vertical?s.y:Math.max(s.x,s.z)))
 mesh.rotation.y+=angle+(s.z>s.x?pi/2:0)
 bbox.setFromObject(mesh);let center=bbox.getCenter(new T.Vector3())
 mesh.position.add(new T.Vector3(x-center.x,-bbox.min.y,z-center.z))
 mesh.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 scene.add(mesh);bbox.getSize(s)
 block(x,z,s.x,s.z,s.y)
 return mesh
}

let floor=new T.Mesh(new T.PlaneGeometry(84,84),new T.MeshStandardMaterial({map:pavement,normalMap:normal,normalScale:new T.Vector2(.89,.89),roughness:.8}));floor.rotation.x=-pi/2;floor.receiveShadow=true;scene.add(floor)
const cream=0xffebc5,wood=0x723f30,slate=0x334454,gold=0xfeb535,teal=0x317577
for(let x of [-15,15])box(x,.005,0,.55,.014,31,0x6e6358)
for(let z of [-11,11])box(0,.006,z,40,.016,.5,0x6e6358)
function ring(x,z,r,w,col,y=.023){
 let m=new T.Mesh(new T.RingGeometry(r-w,r,80),new T.MeshBasicMaterial({color:col}));m.rotation.x=-pi/2;m.position.set(x,y,z);scene.add(m);return m}
ring(0,0,4,.22,0x806d60);ring(0,0,4.4,.08,0x806d60)
const shopNames=['KAVÁRNA','KNIHY','PEKÁRNA','U ZVONU','GALERIE','PRAHA','LÉKÁRNA','VINÁRNA','HOTEL','CUKRÁRNA']
const signs=shopNames.map((name,i)=>{
 let canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;let g=canvas.getContext('2d')
 g.fillStyle=['#193838','#562028','#293345','#493022'][i%4];g.fillRect(0,0,512,256)
 g.fillStyle='#13191f';g.fillRect(6,56,500,196)
 for(let k=0;k<8;k++){
 let x=9+62*k,grad=g.createLinearGradient(x,60,x+48,250)
 grad.addColorStop(0,'#6f8793');grad.addColorStop(.37,'#303f4a');grad.addColorStop(.42,'#252a30');grad.addColorStop(.92,'#68442e');g.fillStyle=grad;g.fillRect(x,59,58,188)
 g.fillStyle='#edb55b';g.fillRect(x+25,80+5*(k%3),8,7)
 g.fillStyle='#121821';g.fillRect(x,102,60,4)
 for(let j=0;j<6;j++){g.fillStyle=pick(['#a86843','#c99562','#55483e','#7b2c25']);g.fillRect(x+j*9,204-rnd()*23,8,25)}
 }
 g.strokeStyle='#cca369';g.lineWidth=2;g.strokeRect(5,5,502,46)
 g.fillStyle='#ffe7b4';g.textAlign='center';g.font='bold 33px Georgia';g.fillText(name.split('').join(' '),256,40)
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 return new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffc078,emissiveIntensity:.38})
})
function shop(x,z,rot,w,id){
 let mesh=new T.Mesh(new T.PlaneGeometry(w-.64,3),signs[id]);mesh.position.set(x+.32*Math.sin(rot),1.51,z+.32*Math.cos(rot));mesh.rotation.y=rot;mesh.receiveShadow=true;scene.add(mesh)
}

function house(x,z,rot,w,h,col){
 let b=(u,y,v,a,l,d,c)=>box(x+u*Math.cos(rot)+v*Math.sin(rot),y,z-u*Math.sin(rot)+v*Math.cos(rot),a,l,d,c,0,rot)
 b(0,h/2,-2.5,w,h,5,col);b(0,h,-2.5,w+.2,.35,5.4,cream)
 let roof=pick([0xbe5038,0xb24932,0x92402f,0xde6841])
 for(let i=0;i<28;i++)b(0,h+.06+i*.087,-2.5,w+.1,.11,5.4-i*.19,roof)
 for(let k=0;k<19;k++)b((k-9)*.36,h-.34,.17,.13,.23,.34,cream)
 b(w*.28,h+2,-2,.61,2,.7,col);b(w*.28,h+3,-2,.8,.19,.9,cream)
 for(let sign of [-1,1])b(sign*(w/2-.22),h/2,.07,.32,h,.24,cream)
 b(0,3.1,.1,w,.25,.4,cream);b(0,.32,.1,w,.64,.3,0x998477)
 let id=Math.floor(rnd()*signs.length);shop(x,z,rot,w,id)
 for(let side of [-1,1])for(let q=0;q<Math.floor(h/.6);q++)b(side*(w/2-.24),.3+q*.6,.18,q%2?.43:.61,.565,.28,0xd4c2a8)
 for(let q=3.25;q<h;q+=2.48)b(0,q,.12,w,.065,.39,cream)
 if(id%3===1){
 for(let k=0;k<11;k++)b((k-5)*(w-.7)/11,2.39,.85,(w-.7)/11,.095,1.27,k%2?cream:0x63251e)
 }
 let n=Math.floor(w/1.82)
 for(let i=0;i<n;i++){
 let u=(i-(n-1)/2)*(w-1)/n
 for(let y=4.55;y<h-.75;y+=2.48){
 b(u,y,.09,1.15,2.03,.2,cream);b(u,y,.21,.91,1.81,.08,pick([0x19232c,0x24303b,0x2c3c46,0x5c4531]))
 for(let k=-1;k<=1;k++)b(u+k*.269,y,.26,.023,1.77,.08,0x433833)
 if(y>3){
 for(let side of [-1,1])b(u+side*.53,y,.22,.09,1.89,.25,cream)
 b(u,y-.55,.27,1,.035,.07,cream)
 if(y<5){
 b(u,y-.95,.53,1.42,.13,.72,cream)
 for(let t=-5;t<=5;t++)b(u+.123*t,y-.59,.83,.028,.67,.028,slate)
 b(u,y-.27,.83,1.38,.046,.05,slate)
 }
 }
 b(u,y,.27,.065,1.84,.06,cream);b(u,y+.24,.27,1,.07,.06,cream)
 b(u,y-1,.23,1.28,.15,.42,cream);b(u,y+1,.21,1.26,.12,.32,cream)
 }}
}
const palette=[0xc3a882,0xb88772,0xcaa86a,0xd2ba98,0x90a5a1,0xb6988b,0xdac699]
for(let side of [-1,1]){
 for(let i=-4;i<=4;i++)house(i*7.7,side*25.6,side===1?pi:0,7.7,pick([10.5,13,15.5]),pick(palette))
 for(let i=-3;i<=3;i++)house(side*34.5,i*7.3,-side*pi/2,7.3,pick([8,10.5,13]),pick(palette))
}
for(let x of [-26,-19,20,27])house(x,-13,0,7,pick([10.5,13]),pick(palette))
for(let x of [-25,-18,18,25])house(x,14,pi,7,pick([8,10.5]),pick(palette))
for(let x of [-11,-1])house(x,-14,0,6,10.5,pick(palette))

function tower(x,z,h,c){
 box(x,h/2,z,4,h,4,c)
 for(let y of [3,8,h-3,h])box(x,y,z,4.4,.33,4.4,cream)
 for(let i of [-1,0,1])box(x+i*1.04,h-1.55,z+2.03,.56,1.83,.2,slate)
 put('p',x,h+2.8,z,4.6,5.6,4.6,slate,0,pi/4)
 for(let a of [-1,1])for(let b of [-1,1]){
 cyl(x+a*1.9,h+.7,z+b*1.9,.7,1.6,.7,c);cone(x+a*1.9,h+2.6,z+b*1.9,1.05,2.8,1.05,slate);ball(x+a*1.9,h+4,z+b*1.9,.26,.26,.26,gold)}
 ball(x,h+5.7,z,.5,.5,.5,gold);cyl(x,h+6.4,z,.09,1.4,.09,gold)
}
tower(-6,-14,14,0xbb8456);tower(5,-21,18,0xc5a88c);tower(11,-21,18,0xc5a88c)
const dial=texture(512,g=>{
 g.translate(256,256);g.fillStyle='#173447';g.fillRect(-256,-256,512,512);g.strokeStyle='#ffca54'
 for(let r of [248,225,163,93]){g.beginPath();g.lineWidth=r==248?15:5;g.arc(0,0,r,0,tau);g.stroke()}
 g.fillStyle='#ffe195';g.textAlign='center';g.font='bold 34px Georgia'
 for(let i=1;i<=12;i++){g.rotate(pi/6);g.fillText(i,0,-181);g.fillRect(-3,-245,6,17)}
 g.rotate(.77);g.fillRect(-7,-160,14,190);g.rotate(-1.9);g.fillRect(-8,-110,16,135);g.beginPath();g.arc(0,0,20,0,tau);g.fill()
})
let clock=new T.Mesh(new T.CircleGeometry(1.86,64),new T.MeshBasicMaterial({map:dial}));clock.position.set(-6,9.72,-11.73);scene.add(clock)

const obstacles=[]
function block(x,z,w,d,h=3.4){obstacles.push({x,z,w:w/2,d:d/2,h})}
block(-6,-14,4,4,20)
for(let x of [-9,9])for(let z of [-5,5]){
 block(x,z,4.1,2.2)
 box(x,.55,z,4,1.1,2,wood);box(x,1.1,z,4.25,.13,2.22,0xd19a5a)
 for(let i=-2;i<=2;i++)box(x+i*.77,.55,z+1,.69,.93,.09,0xad6437)
 for(let a of [-1,1])for(let b of [-1,1])box(x+a*1.85,1.85,z+b*.87,.12,1.8,.12,wood)
 for(let i=0;i<10;i++){
 let a=x+(i-4.5)*.46,c=i%2?cream:(x*z>0?0xcc3936:teal)
 for(let s of [-1,1]){box(a,2.75,z+s*.71,.465,.12,1.62,c,s*.44);box(a,2.28,z+s*1.43,.46,.32,.13,c)}
 }
 for(let i=0;i<45;i++)ball(x+(i%15-7)*.24,1.29,z+Math.floor(i/15)*.28,.31,.31,.31,[0xf49a1e,0xa5be36,0xd93d21][Math.floor(i%15/5)])
}
for(let x of [-16,16])for(let z of [-10,-2,7,12]){
 block(x,z,1.2,1.2);let plant=tree.scene.clone();plant.position.set(x,0,z);plant.rotation.y=rnd()*6
 let height=new T.Box3().setFromObject(plant).getSize(new T.Vector3()).y
 plant.scale.multiplyScalar((7+rnd()*2)/height)
 plant.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.alphaTest=.48;o.material.transparent=false}})
 scene.add(plant)
}
for(let x of [-22.5,23.5])block(x,-15.5,14,5.6,17)
for(let x of [-21.5,21.5])block(x,16.5,14,5.6,17)
for(let x of [-11,-1])block(x,-16.5,6,5.6,14)
for(let x of [5,11])block(x,-21,4.3,4.3,25)
block(8,-21.5,5,4,18)
box(8,6,-21.5,6,12,4,0xb3a083)
put('p',8,14,-21.5,7,6,5,slate,0,pi/4)
for(let i=0;i<9;i++)box(5.4+i*.65,7.4,-19.45,.33,6,.2,slate)
for(let side of [-1,1]){
 const street=new T.Mesh(new T.PlaneGeometry(65,6),new T.MeshStandardMaterial({map:pavement,color:0x686769,roughness:.75}))
 street.rotation.x=-pi/2;street.position.set(0,.011,21.8*side);street.receiveShadow=true;scene.add(street)
 for(let i=-10;i<=10;i++)box(i*3,.02,21.8*side,1.45,.01,.08,0xc5bdb3)
 for(let i=-2;i<=2;i++)box(0,.021,21.8*side+i*1.04,2.7,.01,.47,0xb8b1a6)
 for(let x of [-31,31]){
 box(x,.019,0,4.6,.015,40,0x5b5957)
 for(let z=-6;z<=6;z++)box(x,.03,z*3,.07,.01,1.33,cream)
 }
 for(let x of [-24,-9,9,24])prop(5,x,side*19.3,0,4.4,true)
 for(let x of [-20,20])for(let z of [-7,6])prop(4,x,z,pi/2,2.2)
 for(let z of [-9,0,10])prop(7,side*26,z,0,2.8)
 for(let z of [-6,6])prop(6,side*22,z,side*pi/2,3.7)
 for(let z of [-8,1,10])prop(5,side*13,z,0,4.4,true)
}
for(let [id,x,z,ang] of [[0,18,-10,0],[1,-18,-10,2],[2,12,14,1],[0,-11,14,1]]){
 prop(id,x,z,ang*pi/2,[4,4.6,4.8,5.4][id])
}
for(let x of [-6,6])for(let z of [-10,12])prop(4,x,z,z<0?0:pi,2.1)

block(0,0,4.4,4.4)
for(let [y,w,h,c] of [[.14,5,.28,0xb39679],[.42,4.65,.48,0xd1b693],[.69,4.91,.2,cream],[.8,4.44,.08,0x235762],[1.38,.68,1.1,0xe8c99b],[1.97,2.25,.26,cream],[2.13,2,.08,0x407075],[2.39,.41,.5,cream]])cyl(0,y,0,w,h,w,c)
ball(0,2.8,0,.54,.54,.54,gold)
function arched(x,z,base,width,height,door=false){
 const r=width/2
 box(x,base+height/2,z,width,height,.11,door?wood:0x172933)
 cyl(x,base+height,z,width,.115,width,door?wood:0x172933,pi/2)
 for(let k=0;k<17;k++){
 let a=(k+.5)*pi/17
 box(x+Math.cos(a)*(r+.07),base+height+Math.sin(a)*(r+.07),z+.05,.16,(r+.09)*pi/17,.21,0xccb998,0,0,a)
 }
 for(let s of [-1,1])box(x+s*(r+.07),base+height*.5,z+.05,.16,height,.23,0xccb998)
 for(let j=-2;j<=2;j++){
 let h=height+Math.sqrt(r*r-(j*r*.34)**2)
 box(x+j*r*.34,base+h/2,z+.07,.035,h,.04,door?0x45281f:0xb1a082)
 }
 for(let k=0;k<height;k+=.74)box(x,base+k,z+.08,width,.034,.04,door?0x342221:0x635549)
}
for(let x of [5,11]){
 for(let y of [1,5.6,11.7])for(let s of [-1,1])arched(x+s*.82,-18.88,y,.97,y>11?1.93:3.31)
 for(let s of [-1,1]){
 box(x+s*1.87,7,-18.86,.36,14,.51,0xc8b18c)
 for(let i=0;i<22;i++)box(x+s*1.87,.32+i*.62,-18.61,.4,.586,.12,0xb9a686)
 }
 for(let y of [.47,5.11,10.54,14.34])box(x,y,-18.77,4.3,.22,.66,cream)
}
arched(8,-19.31,.04,1.92,2.47,true)
for(let r of [1.34,1.2,.91,.78,.31]){let mesh=new T.Mesh(new T.TorusGeometry(r,.052,8,48),new T.MeshStandardMaterial({color:0xe5c79b}));mesh.position.set(8,6.7,-19.13);scene.add(mesh)}
cyl(8,6.7,-19.26,2.6,.12,2.6,0x1c3848,pi/2)
for(let i=0;i<10;i++)box(8,6.7,-19.16,2.38,.053,.1,0xc7b185,0,0,i*pi/10)
for(let y of [4.28,9.13])box(8,y,-19.32,2.57,.22,.41,cream)
for(let x of [-6]){
 for(let y of [.65,4.92,7.46,11.95])box(x,y,-11.86,4.18,.13,.58,0xd3c4a5)
 for(let j=0;j<23;j++)for(let side of [-1,1])box(x+side*1.8,j*.48+.25,-11.72,.45,.44,.14,0xbda888)
}
for(let [x,z,w] of [[-22.5,-18,14],[23.5,-18,14],[-21.5,14,14],[21.5,14,14],[-6,-19,16]]){
 for(let j=0;j<7;j++){
 let u=x+(j-3)*(w/7)
 for(let h of [1.55,4.42,7.18]){
 box(u,h,z-.07,1.25,2,.18,cream)
 box(u,h,z-.19,1.07,1.82,.1,0x2a3744)
 box(u,h,z-.27,.058,1.82,.06,cream);box(u,h+.24,z-.27,1.08,.061,.06,cream)
 }}
}

const shadowTex=texture(128,g=>{let grad=g.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#231607bc');grad.addColorStop(.48,'#281b113b');grad.addColorStop(1,'#22110000');g.fillStyle=grad;g.fillRect(0,0,128,128)})
const traffic=[]
const rx=31,rz=22.45,corner=4.8,straightX=2*(rx-corner),straightZ=2*(rz-corner),arc=corner*pi/2,lap=2*(straightX+straightZ)+4*arc
function routeAt(d){
 d=(d+lap)%lap
 let x=-rx+corner,z=-rz,yaw=pi/2
 for(let len of [straightX,straightZ,straightX,straightZ]){
 let ds=Math.min(len,d)
 x+=ds*Math.sin(yaw);z+=ds*Math.cos(yaw)
 if(d<=len)break
 d-=len
 let end=yaw-Math.min(arc,d)/corner
 x+=corner*(Math.cos(end)-Math.cos(yaw));z+=corner*(Math.sin(yaw)-Math.sin(end))
 yaw=end
 if(d<=arc)break
 d-=arc
 }
 return {x,z,yaw}
}
function putCar(v){
 let {x,z,yaw}=routeAt(v.s)
 v.x=x;v.z=z;v.sin=Math.sin(yaw);v.cos=Math.cos(yaw)
 v.root.position.set(x,.03,z);v.root.rotation.y=yaw
}
for(let [i,id] of [0,1,3,0,2,1,0,3].entries()){
 let root=new T.Group(),car=models[id].scene.clone(),b=new T.Box3().setFromObject(car),size=b.getSize(new T.Vector3())
 let length=[4,4.55,4.75,5.05][id]
 car.scale.multiplyScalar(length/size.z)
 b.setFromObject(car);let mid=b.getCenter(new T.Vector3())
 car.position.set(-mid.x,-b.min.y,-mid.z)
 let wheels=[],lights=[]
 car.traverse(o=>{
 if(o.name.startsWith('wheel_')&&o.name.length===8)wheels.push(o)
 if(o.isMesh){
 o.castShadow=o.receiveShadow=true
 if(o.name==='body'&&id===0){o.material=o.material.clone();o.material.color.set([0xc04539,0xaba87f,0x759cbd][i/3])}
 }
 })
 root.add(car);scene.add(root);shadow(root,0,0,3.5,length*1.55)
 for(let side of [-1,1]){
 let light=new T.Mesh(new T.BoxGeometry(.32,.085,.03),new T.MeshBasicMaterial({color:0xff3019,toneMapped:false}))
 light.position.set(.62*side,.72,-length*.49);root.add(light);lights.push(light)
 }
 let v={id,root,wheels,lights,initial:(i+.37)*lap/8,length,halfW:size.x*length/size.z*.5,speed:0,cruise:4.6+(i%3)*.64}
 v.s=v.initial;putCar(v);traffic.push(v)
}
function carGap(v,x,z){
 let dx=x-v.x,dz=z-v.z
 return Math.max(Math.abs(dx*v.sin+dz*v.cos)-v.length*.5,Math.abs(dx*v.cos-dz*v.sin)-v.halfW)
}
function inTraffic(x,z){return (Math.abs(x)>26||Math.abs(z)>18)&&traffic.some(v=>carGap(v,x,z)<.32)}
function updateCars(dt){
 for(let [i,v] of traffic.entries()){
 let next=traffic[(i+1)%traffic.length]
 let gap=(next.s-v.s+lap)%lap-(v.length+next.length)/2-1.8
 for(let a of actors){
 if(Math.abs(a.x-v.x)>13||Math.abs(a.z-v.z)>13)continue
 let dx=a.x-v.x,dz=a.z-v.z,along=dx*v.sin+dz*v.cos,across=Math.abs(dx*v.cos-dz*v.sin)
 if(along>0&&across<v.halfW+.72)gap=Math.min(gap,along-v.length/2-1.1)
 }
 let wanted=Math.min(v.cruise,Math.sqrt(Math.max(0,gap)*6.2))
 v.speed+=clamp(wanted-v.speed,-6.8*dt,2.6*dt)
 let ds=Math.max(0,Math.min(gap,v.speed*dt))
 const old=v.s
 v.s=(v.s+ds)%lap;putCar(v)
 if(actors.some(a=>carGap(v,a.x,a.z)<.29)){
 v.s=old;putCar(v);v.speed=ds=0
 }
 for(let lamp of v.lights)lamp.visible=wanted<v.speed+.02&&wanted<v.cruise||ds===0
 for(let w of v.wheels)w.rotateX(ds/.34)
 }
}
const lockers=[{x:-5.9,z:6.8,id:1,color:0x4edac3},{x:5.9,z:6.8,id:2,color:0xb998ff}]
const outfits=['Street clothes','Market crew','Hotel staff']
for(let l of lockers){
 block(l.x,l.z,1.05,.7,2.12)
 box(l.x,1.04,l.z,1,2.08,.67,0x25363b)
 for(let sign of [-1,1]){
 let xx=l.x+sign*.237
 box(xx,1.05,l.z+.349,.449,1.95,.043,l.color)
 for(let j=0;j<4;j++)box(xx,1.72+j*.054,l.z+.38,.29,.02,.025,0x1a2c35)
 box(xx+.12,1.08,l.z+.39,.042,.18,.047,0x24363b)
 }
 let label=texture(256,g=>{g.fillStyle='#101e27';g.fillRect(0,0,256,256);g.strokeStyle='#fff4da';g.lineWidth=10;g.beginPath();g.moveTo(99,73);g.arc(128,73,29,pi,2*pi+.5*pi);g.lineTo(128,119);g.lineTo(220,182);g.lineTo(36,182);g.lineTo(128,119);g.stroke()})
 let sign=new T.Sprite(new T.SpriteMaterial({map:label,color:l.color}));sign.position.set(l.x,2.48,l.z);sign.scale.setScalar(.58);scene.add(sign)
 ring(l.x,l.z,.98,.048,l.color)
}

const spray=[]
const water=new T.MeshPhysicalMaterial({color:0x4b99a0,roughness:.24,clearcoat:.9,transparent:true,opacity:.86})
for(let [y,r] of [[.83,2.21],[2.16,1]]){
 let pool=new T.Mesh(new T.CircleGeometry(r,64),water);pool.rotation.x=-pi/2;pool.position.y=y;scene.add(pool)
}
for(let i=0;i<12;i++){
 let a=i*pi/6,curve=new T.QuadraticBezierCurve3(new T.Vector3(.74,2.16,0),new T.Vector3(1.56,3.41,0),new T.Vector3(1.92,.83,0))
 let arc=new T.Mesh(new T.TubeGeometry(curve,24,.019,6,false),new T.MeshBasicMaterial({color:0xd8fbff,transparent:true,opacity:.64}))
 arc.rotation.y=a;scene.add(arc)
 let r=ring(1.92*Math.cos(a),-1.92*Math.sin(a),.15,.015,0xbcefff,.841)
 r.material.transparent=true;spray.push(r)
}
for(let [h,r] of [[.27,4.89],[.4,4.7],[.65,4.85],[1.1,.87],[1.76,.9],[1.87,1.96],[2.33,.55]])cyl(0,h,0,r,.08,r,0x765a3e)
for(let i=0;i<48;i++){let a=i*pi/24;ball(2.33*Math.cos(a),.5,2.33*Math.sin(a),.11,.15,.11,0x8c7053)}
for(let x of [-7.8,-4.2])box(x,5.5,-11.88,.32,11,.22,cream)
box(-6,2,-11.86,2.25,4,.19,wood)
cyl(-6,4,-11.84,2.25,.17,2.25,wood,pi/2)
for(let x of [-6.9,-6.45,-6,-5.55,-5.1])box(x,2,-11.72,.04,3.95,.06,0xb97840)
for(let x of [-6.76,-5.24]){box(x,6.5,-11.83,.75,1.69,.2,cream);box(x,6.5,-11.71,.56,1.47,.1,slate)}
for(let x of [-9,9])for(let z of [-5,5]){
 for(let i=-2;i<=2;i++){
 box(x+i*.8,1.25,z,.06,.27,1.91,wood)
 for(let j=0;j<5;j++)for(let k=0;k<3;k++)ball(x+i*.76+(k-1)*.21,1.34+rnd()*.09,z-j*.22,.24,.24,.24,[0x84201f,0x8caa42,0xfa8b13,0x6c3048,0x9ab741][i+2])
 }
 for(let s of [-1,1])for(let j=0;j<2;j++)box(x,1.18+j*.13,z+s*.96,4.1,.095,.068,0xb3804e)
 for(let i=-6;i<=6;i++)box(x+i*.31,.53,z-1,.29,1,.04,0xb57843)
}
function shadow(obj,x,z,w,d){
 let m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));m.rotation.x=-pi/2;m.position.set(x,.027,z);obj.add(m)
}
for(let o of obstacles)if(o.h<10)shadow(scene,o.x,o.z,o.w*3.6,o.d*3.8)

bake()

let audio,muted=false
function sound(hz,seconds=.14,delay=0,type='sine'){
 if(!audio||muted)return
 const start=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=hz;o.type=type;g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.078,start+.008);g.gain.exponentialRampToValueAtTime(.0001,start+seconds)
 o.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+seconds)
}
function bytes(str,Type=Uint8Array){return new Type(Uint8Array.from(atob(str),c=>c.charCodeAt(0)).buffer)}
const stream=new Blob([bytes(assets['rigs.dat'])]).stream().pipeThrough(new DecompressionStream('gzip'))
const rigs=await new Response(stream).json()
const tex={}
await Promise.all(Object.entries(assets.textures).map(async ([key,value])=>{
 let t=await new T.TextureLoader().loadAsync('data:image/webp;base64,'+value);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;tex[key]=t
}))
const aliases={Spine:'spine',Spine2:'chest',RightHand:'hand_R',RightArm:'upperarm_R',RightForeArm:'forearm_R',LeftForeArm:'forearm_L',LeftUpLeg:'thigh_L',RightUpLeg:'thigh_R',LeftLeg:'calf_L',RightLeg:'calf_R'}
const cast=rigs.models.map(spec=>{
 const bind=new T.Group(),bones=rigs.names.map((name,i)=>{
 let b=new T.Bone();b.name=aliases[name]||name
 new T.Matrix4().set(...spec.local[i].flat()).decompose(b.position,b.quaternion,b.scale)
 return b
 })
 bones.forEach((b,i)=>(rigs.parents[i]<0?bind:bones[rigs.parents[i]]).add(b))
 bind.updateMatrixWorld(true)
 let skeleton=new T.Skeleton(bones)
 for(let part of spec.parts){
 let geo=new T.BufferGeometry()
 const attr=(key,source,Type,n,scale)=>geo.setAttribute(key,new T.BufferAttribute(Float32Array.from(bytes(source,Type),v=>v/scale),n))
 attr('position',part.pos,Int16Array,3,12000);attr('normal',part.norm,Int8Array,3,127);attr('uv',part.uv,Int16Array,2,15000)
 geo.setAttribute('skinIndex',new T.Uint8BufferAttribute(bytes(part.j),4));attr('skinWeight',part.w,Uint8Array,4,255)
 geo.setIndex(new T.Uint16BufferAttribute(bytes(part.idx,Uint16Array),1))
 let m=new T.MeshStandardMaterial({map:tex[part.tex]||null,color:new T.Color(...part.color.slice(0,3)),roughness:.76,side:part.alpha?T.DoubleSide:T.FrontSide,alphaTest:part.alpha?.4:0})
 let o=new T.SkinnedMesh(geo,m);o.name='part_'+part.slot;o.frustumCulled=false;o.castShadow=['skin','full','hair','feet'].includes(part.slot);o.receiveShadow=true
 bind.add(o);o.normalizeSkinWeights();o.bind(skeleton)
 }
 let animations=spec.clips.map((clip,index)=>{
 let q=bytes(clip.q,Int16Array),h=bytes(clip.h,Float32Array),length=h.length/3
 let times=Float32Array.from({length:length+1},(_,i)=>i/clip.fps)
 let tracks=bones.map((b,i)=>{
 const qs=Float32Array.from({length:4*(length+1)},(_,j)=>q[((Math.floor(j/4)%length)*bones.length+i)*4+j%4]/32767)
 return new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,qs)
 })
 tracks.push(new T.VectorKeyframeTrack('Hips.position',times,[...h,...h.slice(0,3)]))
 return new T.AnimationClip(['idle','walk','run'][index],-1,tracks)
 })
 bind.rotation.y=pi
 return {scene:bind,animations,height:spec.height}
})
const actors=[],keys={},dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function dress(a,id){
 if(a.model){
 a.model.traverse(o=>{if(o.isSkinnedMesh){if(['part_skin','part_full','part_hair'].includes(o.name))o.material.dispose();o.skeleton.dispose()}})
 a.root.remove(a.model);a.mixer.stopAllAction();a.layers=null
 }
 let src=cast[id],model=a.model=clone(src.scene);a.root.add(model);a.outfit=id;a.bones={}
 const size=a.role==='npc'?(id>=3&&id<=5?1.57:1.68)+(a.i*7%13)*.014:1.82
 model.scale.setScalar(size/src.height)
 model.traverse(o=>{
 if(o.isBone)a.bones[o.name]=o
 if(!o.isSkinnedMesh)return
 o.frustumCulled=false
 if(o.name==='part_full'||o.name==='part_hair'||o.name==='part_skin'){
 o.material=o.material.clone()
 let dye=o.material.color
 if(o.name==='part_full'){
 if(a.role==='npc'){
 let tint=new T.Color(a.coat)
 o.material.onBeforeCompile=shader=>{
 shader.uniforms.tint={value:tint}
 shader.fragmentShader='uniform vec3 tint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float chroma=dot(diffuseColor.rgb,vec3(.25,.55,.2));
 diffuseColor.rgb=mix(diffuseColor.rgb,chroma*tint*4.1,.88);`)
 }
 }
 if(a.role==='npc')dye.multiplyScalar(1.3)
 if(a.role==='cop')dye.set(0x537ac4)
 }
 if(o.name==='part_hair'&&a.role==='npc')dye.multiplyScalar([.49,1,1.7,2.6][a.i%4])
 if(o.name==='part_skin'&&a.role==='npc')dye.multiplyScalar(.83+.09*(a.i%5))
 }
 })
 a.curl=Object.entries(a.bones).filter(([n])=>/Hand(Index|Middle|Pinky|Ring)[12]/.test(n)).map(([,b])=>{b.userData.rest=b.quaternion.clone();return b})
 let mixer=a.mixer=new T.AnimationMixer(model)
 ;[a.idle,a.walk,a.sprint]=src.animations.map(clip=>mixer.clipAction(clip).play())
 a.idle.time=a.i*.25;a.walk.time=a.i*.103;a.walk.weight=a.sprint.weight=0
 if(a.role==='cop'||id===1){
 let hat=new T.Group(),blue=a.role==='cop'?0x112747:0xf3b02f
 function piece(geo,x,y,z,c){let obj=new T.Mesh(geo,new T.MeshStandardMaterial({color:c}));obj.position.set(x,y,z);hat.add(obj)}
 piece(new T.CylinderGeometry(.086,.105,.082,24),0,0,0,blue)
 piece(new T.BoxGeometry(.153,.01,.072),0,-.032,-.1,blue)
 piece(new T.BoxGeometry(.031,.03,.012),0,0,-.099,0xffbc50)
 a.bones.Head.add(hat);hat.position.set(0,.183,-.012)
 }
}
function actor(x,z,coat,role,i){
 let root=new T.Group;scene.add(root);shadow(root,0,0,1.22,.88)
 const a={root,x,z,X:x,Z:z,angle:0,role,i,phase:0,speed:0,blend:0,reach:0,coat}
 actors.push(a)
 dress(a,role==='player'?0:role==='cop'?2:[3,7,5,0,4,6,2,1,6,3,7,4,5][i%13])

 const marker=new T.Mesh(new T.OctahedronGeometry(.093),new T.MeshBasicMaterial({color:role==='cop'?0x398dff:0xffc442,toneMapped:false}))
 if(role!=='player'){root.add(marker);a.dot=marker}
 return a
}
function animate(a,dt){
 let range=dist(p,a)
 if(range>15&&a.role==='npc'){
 a.buffer=(a.buffer||0)+dt
 if(a.buffer<(range>24?.12:.067)){a.root.position.set(a.x,0,a.z);return}
 dt=a.buffer;a.buffer=0
 }
 let desired=a===p&&target?Math.atan2(target.x-p.x,target.z-p.z)+.24:a.angle
 let delta=desired-a.root.rotation.y
 a.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*14))
 a.root.position.set(a.x,0,a.z)
 let speed=t-a.moved<.07?a.speed:0
 a.blend+=(Math.min(1,speed*1.4)-a.blend)*(1-Math.exp(-dt*12))
 a.run+=(clamp((speed-1.94)/1.6,0,1)-a.run)*(1-Math.exp(-dt*10))
 a.walk.weight=a.blend*(1-a.run);a.sprint.weight=a.blend*a.run;a.idle.weight=1-a.blend
 const cycle=clamp(speed/(1.32+a.run*1.19),.56,2.12)
 a.walk.timeScale=cycle*a.walk.getClip().duration;a.sprint.timeScale=cycle*a.sprint.getClip().duration
 a.sprint.time=a.walk.time/a.walk.getClip().duration*a.sprint.getClip().duration
 if(a.layers)for(let [bone,q] of a.layers)bone.quaternion.copy(q)
 a.model.position.y=0;a.mixer.update(dt)
 for(let b of a.curl){b.quaternion.copy(b.userData.rest);b.rotateX(.32)}
 if(a.role!=='npc'){
 a.layers??=['spine','chest','upperarm_R','forearm_R','forearm_L','thigh_L','thigh_R','calf_L','calf_R'].map(k=>[a.bones[k],new T.Quaternion()])
 for(let [bone,q] of a.layers)q.copy(bone.quaternion)
 }
 let b=a.bones
 a.reach+=((a===p&&target?clamp(1.9-dist(p,target),0,1):0)-a.reach)*(1-Math.exp(-dt*10))
 if(a.reach>.001){
 b.spine.rotateX(.24*a.reach);b.chest.rotateY(-.22*a.reach)
 if(target){
 const upper=b.upperarm_R,fore=b.forearm_R,hand=b.hand_R
 const loc=node=>node.getWorldPosition(new T.Vector3())
 const shoulder=loc(upper),elbow=loc(fore),wrist=loc(hand)
 const first=shoulder.distanceTo(elbow),second=elbow.distanceTo(wrist)
 const dir=new T.Vector3(target.x-a.x,0,target.z-a.z).normalize()
 const goal=new T.Vector3(target.x,.98,target.z).addScaledVector(dir,-.19)
 goal.x-=dir.z*.14;goal.z+=dir.x*.14
 const axis=goal.clone().sub(shoulder),d=clamp(axis.length(),.14,first+second-.008)
 axis.normalize()
 const f=(first*first-second*second+d*d)/(2*d)
 const bend=new T.Vector3(-dir.z,-1,dir.x)
 bend.addScaledVector(axis,-bend.dot(axis)).normalize()
 const mid=shoulder.clone().addScaledVector(axis,f).addScaledVector(bend,Math.sqrt(Math.max(0,first*first-f*f)))
 function aim(bone,child,dest){
 let origin=loc(bone),v=loc(child).sub(origin).normalize(),u=dest.clone().sub(origin).normalize()
 let q=new T.Quaternion().setFromUnitVectors(v,u).multiply(bone.getWorldQuaternion(new T.Quaternion()))
 let local=bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)
 bone.quaternion.slerp(local,a.reach)
 }
 aim(upper,fore,mid);aim(fore,hand,goal)
 }
 }
 if(a===p){
 let turn=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-1,1)
 b.spine.rotateZ(-turn*.12*a.blend);b.chest.rotateY(turn*.25*a.blend)
 if(keys.f)b.spine.rotateX(.1*a.blend)
 }
}
let p=actor(0,9,0xffb218,'player',0)
const points=[[-1.2,7.62],[4,6],[-5,3],[6,-4],[1,-8],[-12,0],[11,9],[12,-9],[-4,-6],[4,1],[-6,9],[8,0],[-10,-9],[7,11],[14,3],[-14,-5],[-20,1],[20,1],[-23,9],[24,10],[11,-15],[-3,14],[5,16],[-4,18],[-7,19],[13,18],[-13,18],[28,3],[-28,-3],[18,3],[-19,4],[1,11],[20,-7],[-17,-6],[9,-9],[-2,-11],[-9,2],[6,8],[-3,6],[2,5],[3,-11],[10,12],[-14,14],[7,-14],[-17,10],[24,-1]].map(([x,z])=>({x,z})).filter(n=>free(n.x,n.z,.5))
const folk=points.map(({x,z},i)=>actor(x,z,pick([0xbb4a47,0x225f5d,0x54487a,0x416176,0x553a21,0x659073,0x30363e,0x917754]),'npc',i))
for(let [side,x] of [[1,.82],[-1,-.82]]){
 let a=actor(x,side*17.4,0x9f593a,'npc',folk.length)
 a.crossing=[{x,z:side*24.32},{x:x+side*4.8,z:side*24.32},{x,z:side*24.32},{x,z:side*17.4},{x:x-side*4.8,z:side*17.4},{x,z:side*17.4}]
 folk.push(a)
}
const cops=[[-12,-9],[13,9],[-24,-3],[22,12]].map(([x,z],i)=>actor(x,z,0x2353a4,'cop',i))
const gate={x:0,z:18},exit=ring(0,18,1.45,.22,0x1bd794),halo=ring(0,0,.55,.044,0xffdd56,.04)
const patrols=[
 [[-12,-9],[1,-10],[13,-11],[6,-16],[-4,-9]],
 [[13,9],[5,10],[5,-4],[12,0],[15,11]],
 [[-24,-3],[-18,4],[-12,10],[-6,5],[-15,-6]],
 [[22,12],[27,-2],[19,-7],[15,5],[10,17],[-2,18]]
].map(route=>route.map(([x,z])=>({x,z})))
const items=[['Leather wallet',50,'WALLET'],['Silver watch',90,'WATCH'],['Train ticket',30,'TICKET'],['Brass key',40,'KEY'],['Coin purse',60,'PURSE']]
let investigation,investigator,searchEnd,stage,report,blended,seen,watch,scans,decoy,streak,haul,mouseYaw=0,mousePitch=.159,camX=0,camZ=9
const wallet=new T.Mesh(new T.BoxGeometry(.102,.139,.033),new T.MeshStandardMaterial({color:0x603522}))
p.bones.hand_R.add(wallet);wallet.position.y=.098
const lure=ring(0,0,.45,.045,0x88edff)
let compromised=new Set(),locker=null,recognition=0,covered=false,observer=null
function wear(id){
 if(p.outfit===id)return
 dress(p,id);p.bones.hand_R.add(wallet);p.layers=null;p.reach=0;recognition=0
}
function change(){
 if(!locker){say('Find a locker • Teal for market crew, purple for hotel staff.');return}
 if(alarm||target||seen){say('Change when you are out of patrol sight and clear of pursuit.');return}
 let id=locker.id===p.outfit?0:locker.id
 wear(id);sound(520,.14);heat=Math.max(0,heat-18)
 say(compromised.has(id)?'Recognized outfit • Find another locker':id===1?'Market crew • Witnesses react more slowly near market stalls':id===2?'Hotel staff • Patrols notice you at shorter range by the outer streets':'Back in street clothes',4)
}
function coverState(dt){
 locker=lockers.find(l=>dist(p,l)<1.95)
 let id=p.outfit
 covered=!!id&&!compromised.has(id)&&!keys.shift&&!alarm&&(id===1?Math.abs(p.x)<13&&Math.abs(p.z)<11:Math.abs(p.x)>13||Math.abs(p.z)>11)
 observer=id&&!compromised.has(id)&&!alarm?folk.find(a=>a.outfit===id&&sees(a,p,4,.45)):null
 recognition=clamp(recognition+(observer?.34:-.42)*dt,0,1)
 if(recognition>=1){
 compromised.add(id);covered=false;inspect(p);heat=Math.min(99,heat+32);recognition=0
 say('Disguise blown • A staff member recognized you.',3.2);sound(195,.24)
 }
}

function inspect(pos,duration=6){
 investigation={x:pos.x,z:pos.z};searchEnd=t+duration
 investigator=cops.reduce((a,b)=>dist(a,pos)<dist(b,pos)?a:b);investigator.nav=0
}
function cancel(text){target=null;stage=0;charge=0;say(text)}
function mistake(reason){
 if(seen||heat>=63||target?.suspicious>t){chase(reason);return}
 let pos=target||p
 pos.suspicious=t+4;heat=Math.min(99,heat+47);inspect(pos)
 sound(180,.21);cancel('Reported • Leave the search area')
}
function windowFor(){
 let tight=target.item[1]>=80
 return stage===1?[.38,tight?.61:.71]:[.53,tight?.72:.83]
}
function attempt(){
 if(!target)return
 let [lo,hi]=windowFor()
 if(charge<lo||charge>hi){mistake('Mistimed the lift');return}
 if(stage===1){stage=2;charge=0;sound(760,.08);return}
 let [item,value]=target.item
 target.paid=true;loot+=value;haul.push(item);heat=Math.min(100,heat+9)
 p.grab=t;sound(1240,.18);sound(1760,.14,.07)
 cancel(item+'  +'+value+'  •  '+(loot>=100?'Return to the green exit':'Find another pocket'))
 if(heat>=100)chase('Witnesses raised the alarm')
}

function free(x,z,r=.39){return Math.abs(x)<33&&Math.abs(z)<24.65&&!obstacles.some(o=>Math.abs(x-o.x)<o.w+r&&Math.abs(z-o.z)<o.d+r)}
function clear(a,b,r=0){
 if(!r&&(Math.abs(a.x)>26||Math.abs(a.z)>18||Math.abs(b.x)>26||Math.abs(b.z)>18)){
 let steps=Math.ceil(dist(a,b)*2)
 for(let i=1;i<steps;i++)if(inTraffic(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps))return false
 }
 const dx=b.x-a.x||1e-9,dz=b.z-a.z||1e-9
 for(let o of obstacles){
 if(!r&&o.h<1.13)continue
 let x=(o.x-a.x)/dx,z=(o.z-a.z)/dz,w=(o.w+r)/Math.abs(dx),h=(o.d+r)/Math.abs(dz)
 if(Math.max(0,x-w,z-h)<Math.min(1,x+w,z+h))return false
 }return true
}
const nodes=[]
for(let o of obstacles)for(let s of [-1,1])for(let k of [-1,1]){
 let x=o.x+s*(o.w+.71),z=o.z+k*(o.d+.71);if(free(x,z,.48))nodes.push({x,z})}
for(let n of nodes)n.edges=nodes.filter(b=>b!==n&&dist(n,b)<13&&clear(n,b,.42))
function next(a,b){
 if(clear(a,b,.39))return b
 const open=new Set()
 for(let n of nodes){n.cost=Infinity;n.score=Infinity;n.first=null
 let d=dist(a,n);if(d<10&&d>.12&&clear(a,n,.39)){n.cost=d;n.score=d+dist(n,b);open.add(n);n.first=n}}
 let closest=null
 while(open.size){
 let u;for(let n of open)if(!u||n.score<u.score)u=n
 if(clear(u,b,.39))return u.first
 if(!closest||dist(u,b)<dist(closest,b))closest=u
 open.delete(u)
 for(let n of u.edges){let cost=u.cost+dist(n,u)
 if(cost<n.cost){n.cost=cost;n.score=cost+dist(n,b);n.first=u.first;open.add(n)}}
 }return closest?.first||b
}
function travel(a,b,s,dt){
 if(!a.dest||a.to!==b||a.nav<=t||dist(a,a.dest)<.14){
 a.dest=next(a,b);a.to=b;a.nav=t+(a.role==='npc'?1.25:.32)}
 let d=dist(a,a.dest),v=Math.min(d,s*dt)
 if(d>.03)walk(a,(a.dest.x-a.x)*v/d,(a.dest.z-a.z)*v/d)
}
function sees(a,b,range,cos=.43){
 let d=dist(a,b)
 return d<range&&(d<1.28||Math.cos(Math.atan2(b.x-a.x,b.z-a.z)-a.angle)>cos)&&clear(a,b)
}

function walk(a,dx,dz){let ox=a.x,oz=a.z
 if(free(a.x+dx,a.z)&&!inTraffic(a.x+dx,a.z))a.x+=dx
 if(free(a.x,a.z+dz)&&!inTraffic(a.x,a.z+dz))a.z+=dz
 a.speed=Math.hypot(a.x-ox,a.z-oz)/Math.max(.001,elapsed);if(dx||dz){a.angle=Math.atan2(dx,dz);a.phase+=Math.hypot(dx,dz)*2.8;a.moved=t}
}
let t,heat,alarm,loot,target,charge,paused,ended,until,message,last,cause,focus
function say(s,n=2.3){message=s;until=t+n}
function reset(){
 wear(0);compromised.clear();locker=null;observer=null;recognition=0;covered=seen=false
 for(let v of traffic){v.s=v.initial;v.speed=0;putCar(v)}
 investigation=null;scans=3;stage=0;haul=[];p.grab=-1;mouseYaw=0;mousePitch=.159;camX=0;camZ=9;p.vx=p.vz=0
 heat=alarm=loot=t=charge=0;paused=ended=false;target=null;focus=null;yaw=0;pitch=.159;distance=zoom=4.95;$('#result').hidden=true
 for(let a of actors){a.x=a.X;a.z=a.Z;a.paid=false;a.angle=a==p?pi:a.i*2;a.phase=0;a.root.rotation.y=a.angle;a.speed=0;a.moved=0;a.idx=a.role==='cop'||a.crossing?0:(a.i*11+3)%points.length;a.nav=0;a.dest=null;a.wait=a.i===0?9:(a.i%4)*.28;a.timeout=40;a.suspicious=0;a.item=items[a.i%items.length];a.run=0;a.blend=0;a.reach=0}
 for(let k in keys)keys[k]=false
 say('Collect 100 points and leave via the green exit.',5)
}
function near(){return folk.filter(a=>!a.paid&&dist(p,a)<2.35&&clear(p,a)).sort((a,b)=>dist(p,a)-dist(p,b))[0]}
function chase(reason){if(p.outfit)compromised.add(p.outfit);sound(240,.32,0,"triangle");sound(175,.4,.16,"triangle");alarm=6;investigation=null;cause=reason;last={x:p.x,z:p.z};heat=100;target=null;for(let a of cops)a.nav=0}
function panel(title,info,button){drag=false;if(document.pointerLockElement)document.exitPointerLock();$('#result').hidden=false;$('h2').textContent=title;$('#result p').textContent=info;$('button').textContent=button}
function finish(win){ended=true;sound(win?880:120,.55);panel(win?'Escaped!':'Caught!',win?loot+' points banked in '+Math.round(t)+' seconds • '+haul.join(', '):cause+' • You lost '+loot+' points.','Play again')}
function pause(){if(ended)return;paused=!paused;target=null;for(let k in keys)keys[k]=false;if(paused)panel('Paused','Collect 100 points and return to the south gate.','Resume');else $('#result').hidden=true}
$('button').onclick=()=>ended?reset():pause()
onblur=()=>{if(!paused&&!ended)pause()}
onkeydown=e=>{
 if(e.repeat)return;let k=e.key.toLowerCase();keys[k]=true
 if(window.AudioContext){audio??=new AudioContext();if(audio.state=='suspended')audio.resume()}
 if(k=='m'){muted=!muted;$('#audio').textContent=muted?'Muted':'Sound';sound(720)}
 if(k=='r')reset();if(k=='c'){mouseYaw=p.angle-pi;mousePitch=.159;zoom=4.95}if(k=='escape')pause()
 if(ended||paused)return
 if(k==='x')change()
 if(k===' '&&target)cancel('Attempt cancelled')
 if(k==='g'&&scans&&!alarm&&!target){
 let point={x:p.x,z:p.z}
 for(let d=.25;d<=9;d+=.25){
 let x=p.x-Math.sin(yaw)*d,z=p.z-Math.cos(yaw)*d
 if(!free(x,z,.48))break
 point={x,z}}
 if(dist(point,p)>1){scans--;inspect(point,8);sound(1600,.26);say('Decoy thrown • A guard is investigating.')}
 else say('Aim toward open ground.')
 }
 if(k=='e'&&!alarm){
 if(stage===2&&target)attempt()
 else{target=near();stage=1;charge=0;if(!target)say('Move closer to someone with a gold marker.')}
 }
}
onkeyup=e=>{let k=e.key.toLowerCase();keys[k]=false
 if(k=='e'&&target&&stage===1&&!paused&&!ended)attempt()
}

let elapsed=0;function step(dt){elapsed=dt
 if(t%30<25&&t%30+dt>=25){sound(430,2);sound(872,1.6);sound(1331,1.1)}
 t+=dt
 yaw+=(mouseYaw-yaw)*(1-Math.exp(-dt*24));pitch+=(mousePitch-pitch)*(1-Math.exp(-dt*24))
 let dx=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),dz=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))
 let speed=keys.shift?5.3:keys.f?1.08:1.78
 let v=speed/(Math.hypot(dx,dz)||1),moveX=(dx*Math.cos(yaw)+dz*Math.sin(yaw))*v,moveZ=(dz*Math.cos(yaw)-dx*Math.sin(yaw))*v
 if(target){
 if(dx||dz)cancel('Attempt cancelled')
 else{
 let d=dist(p,target),k=clamp((d-.77)*6,0,2.68)/(d||1)
 moveX=(target.x-p.x)*k;moveZ=(target.z-p.z)*k
 }}
 let weight=1-Math.exp(-dt*(dx||dz?8.8:15))
 p.vx+=(moveX-p.vx)*weight;p.vz+=(moveZ-p.vz)*weight
 if(Math.hypot(p.vx,p.vz)<.035)p.vx=p.vz=0
 walk(p,p.vx*dt,p.vz*dt)
 let chime=t%30>=25,nearby=0
 watch=0
 for(let a of folk){
 if(dist(a,p)<3.4)nearby++
 if(a.suspicious>t)a.angle=Math.atan2(p.x-a.x,p.z-a.z)
 else if(a.crossing){
 if(a!==target&&t>a.wait){
 let mark=a.crossing[a.idx]
 if(dist(a,mark)<.23){a.idx=(a.idx+1)%a.crossing.length;a.wait=t+(a.idx===2||a.idx===5?4:.08)}
 else travel(a,mark,1.37,dt)
 }}
 else if(chime&&dist(a,{x:-6,z:-14})<24)a.angle=Math.atan2(-6-a.x,-14-a.z)
 else if(a!==target&&t>a.wait){
 if(dist(a,points[a.idx])<.55||a.timeout<t){a.idx=(a.idx+7+a.i%5)%points.length;a.wait=t+.35+(a.i%6)*.4;a.timeout=t+37;a.nav=0}
 else travel(a,points[a.idx],.92+.14*(a.i%5),dt)
 }
 a.watching=a!==target&&sees(a,p,4.8,.49)
 if(a.watching)watch++
 }
 for(let i=0;i<folk.length;i++)for(let j=0;j<actors.length;j++){
 let a=folk[i],b=actors[j]
 if(a===b)continue
 let x=a.x-b.x,z=a.z-b.z,d=x*x+z*z
 if(d<.44){d=Math.sqrt(d)||.001;let push=(.665-d)*(b.role==='npc'?.45:1)/d
 if(free(a.x+x*push,a.z+z*push)&&!inTraffic(a.x+x*push,a.z+z*push)){a.x+=x*push;a.z+=z*push}}
 }
 blended=keys.f&&nearby>=2&&!target&&!keys.shift
 updateCars(dt);coverState(dt)
 seen=cops.some(a=>sees(a,p,blended?2:covered&&p.outfit===2?4.5:9,.32))
 if(target){
 charge+=dt*(stage===1?.77:.87)
 if(dist(p,target)>2.55)cancel('Out of reach')
 else if(charge>1)mistake('The target noticed you')
 }
 if(investigation&&t>searchEnd){investigation=null;decoy=false}
 if(!alarm){
 let danger=target?8+watch*(covered&&p.outfit===1?10:23)+(seen?74:0):keys.shift&&seen&&p.speed>3?31:blended?-38:-11
 heat=clamp(heat+dt*danger,0,100)
 if(heat>55&&!investigation&&danger>0)inspect(p)
 if(heat>=100)chase(seen?'A patrol spotted you':'Witnesses raised the alarm')
 }else if(seen){alarm=6;last={x:p.x,z:p.z}}
 else{alarm=Math.max(0,alarm-dt*(blended?1.6:1));if(!alarm){sound(680);heat=30;say('You lost the patrol.');for(let a of cops)a.nav=0}}
 for(let a of cops){
 let route=patrols[a.i],search=investigation&&a===investigator
 let b=alarm?last:search?investigation:route[a.idx]
 if(dist(a,b)<.48){
 if(!alarm&&!search){a.idx=(a.idx+1)%route.length;a.nav=0}
 else a.angle+=dt*1.38
 }else travel(a,b,alarm?4.85:search?2.42:1.43,dt)
 if(alarm&&dist(a,p)<1.07&&clear(p,a))return finish(false)
 }
 if(!alarm&&loot>=100&&dist(p,gate)<1.45)return finish(true)
 focus=near()
 let hint=alarm?cause+' • '+(seen?'Break sight':'Stay hidden for '+alarm.toFixed(1)+'s'):target?(seen?'Guard watching':watch?watch+' witnesses':'No witnesses')+'   ·   Space to cancel':t<until&&message.startsWith('Disguise blown')?message:locker?'X  •  '+(p.outfit===locker.id?'Change back to street clothes':'Wear '+outfits[locker.id])+(seen?'  ·  Guard watching':''):observer?'Staff checking your disguise • '+Math.round(recognition*100)+'%':t<until?message:blended?'Blending with the crowd':investigation?'Investigating • '+Math.ceil(searchEnd-t)+'s':chime?'Clock chime • Eyes on the tower':loot>=100?'Green exit • '+Math.ceil(dist(p,gate))+' m':keys.q?'Focus • Red markers can see you':seen?'In patrol sight • Walk normally':'Hold Q to scan   ·   Hold F in a crowd to blend'
 $('#toast').textContent=hint


}
let yaw=0,pitch=.159,zoom=4.95,distance=zoom,drag=false
const canvas=renderer.domElement
function rotate(e){
 if(paused||ended||(!drag&&document.pointerLockElement!==canvas))return
 mouseYaw-=e.movementX*.004;mousePitch=clamp(mousePitch+e.movementY*.0035,-.12,1.14)
}
window.addEventListener('pointerdown',e=>{
 if(ended||paused||e.target.closest('button'))return
 drag=true
 if(e.button===0&&canvas.requestPointerLock&&!document.pointerLockElement){
 try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
 }
})
window.addEventListener('pointerup',()=>drag=false)
window.addEventListener('mousemove',rotate)
window.addEventListener('contextmenu',e=>e.preventDefault())
window.addEventListener('wheel',e=>{if(!ended&&!paused)zoom=clamp(zoom+e.deltaY*.003,2.5,7.6)})
document.addEventListener('pointerlockchange',()=>{drag=false;$('#look').textContent=document.pointerLockElement?'Mouse look  ·  Esc release':'Click to look  ·  Drag to orbit'})
function follow(dt){
 let s=Math.sin(yaw),c=Math.cos(yaw)
 camX+=(p.x-camX)*(1-Math.exp(-dt*13));camZ+=(p.z-camZ)*(1-Math.exp(-dt*13))
 let x=camX+c*.34,z=camZ-s*.34,y=1.35
 if(!free(x,z,.18)){x=p.x;z=p.z}
 let fov=target?44:keys.q?51:59+Math.max(0,p.speed-3)*2
 camera.fov+=(fov-camera.fov)*(1-Math.exp(-dt*7));camera.updateProjectionMatrix()
 let dx=s*Math.cos(pitch),dz=c*Math.cos(pitch),dy=Math.sin(pitch)
 let limit=zoom
 let back=obstacles.find(o=>o.h>1.4&&Math.abs(x+dx*1.1-o.x)<o.w+.21&&Math.abs(z+dz*1.1-o.z)<o.d+.21)
 if(back&&back.h<4){
 dy=Math.max(.85,dy);dx=s*.49;dz=c*.49
 }
 for(let v=.15;v<zoom;v+=.085){
 let X=x+dx*v,Z=z+dz*v,Y=y+dy*v
 if(inTraffic(X,Z)&&Y<2.45||Math.abs(X)>33.8||Math.abs(Z)>25.02||Y<.25||obstacles.some(o=>Math.abs(o.x-X)<o.w+.22&&Math.abs(o.z-Z)<o.d+.27&&Y<o.h+.2)){
 limit=Math.max(.14,v-.13);break}
 }
 distance=Math.min(limit,distance+(limit-distance)*(1-Math.exp(-dt*9)))
 camera.position.set(x+dx*distance,y+dy*distance,z+dz*distance)
 camera.lookAt(x,y,z);camera.updateMatrixWorld()
 p.model.visible=distance>.72
 for(let a of actors)if(a!==p){
 let ax=a.x-p.x,az=a.z-p.z,l=ax*s+az*c
 let obscure=Math.hypot(a.x-camera.position.x,a.z-camera.position.z)<.88||l>0&&Math.abs(ax*c-az*s)<.54&&l<distance+.5&&l*Math.tan(pitch)<.7
 a.model.visible=!obscure;a.dot.visible=!obscure&&!a.paid
 }
}

function display(dt){
 for(let [i,r] of spray.entries()){let k=(t*1.6+i*.38)%1;r.scale.setScalar(.32+1.38*k);r.material.opacity=.8*(1-k)}
 for(let a of actors){
 animate(a,dt)
 if(a.dot){a.dot.visible=!a.paid;a.dot.position.y=2.08+.035*Math.sin(t*3+a.i);a.dot.rotation.y=t*2}
 
 }
 halo.visible=!!focus&&!alarm;if(focus)halo.position.set(focus.x,.047,focus.z)
 follow(dt)
wallet.visible=(target&&stage===2&&charge>.17)||(t-p.grab<.45)
const scan=!!keys.q
canvas.style.filter=scan?'saturate(.45) contrast(1.12)':''
lure.visible=!!investigation&&!alarm
if(lure.visible){lure.position.set(investigation.x,.054,investigation.z);lure.scale.setScalar(1.3+.45*Math.sin(t*6))}
for(let a of actors){
 if(!a.dot)continue
 let guard=a.role==='cop',warn=guard?sees(a,p,blended?2:covered&&p.outfit===2?4.5:9,.32):a.watching
 a.dot.visible=a.model.visible&&(observer===a||guard||(!a.paid&&(scan||a===focus||a===target))||a.suspicious>t)
 a.dot.material.color.set(observer===a?0xff5043:a.suspicious>t||warn&&(scan||target)?0xff4838:guard?0x60b1ff:0xffcf6a)
 a.dot.scale.setScalar(scan?1.23:.77)
}
if(focus)$('#item').textContent=focus.item[0]+'   +'+focus.item[1]
if(target){
 let [lo,hi]=windowFor()
 $('#green').style.left=lo*100+'%';$('#green').style.width=(hi-lo)*100+'%'
 $('#step').textContent=stage===1?'01   /   REACH':'02   /   LIFT'
 $('#action').textContent=stage===1?'Release E in green':'Tap E in green'
 $('#prize').textContent=target.item[0]+'   +'+target.item[1]
 $('#icon').textContent=['▣','◷','▤','⚿','◈'][items.indexOf(target.item)]
}
$('#role').textContent=outfits[p.outfit]+(compromised.has(p.outfit)?'  /  BLOWN':covered?'  /  ON DUTY':p.outfit?'  /  OFF SITE':'')
$('#role').style.color=compromised.has(p.outfit)?'#ff775e':covered?'#63f5c4':'#ffefd4'
$('#statusline').textContent=alarm?'PURSUIT':investigation?'INVESTIGATING':blended?'BLENDED':seen?'OBSERVED':'UNNOTICED'
$('#statusline').style.color=alarm?'#ffa78d':seen||investigation?'#ffce69':'#aff3da'
$('#charges').textContent='G  ·  Decoy ×'+scans

 $('#center').hidden=!focus||!!alarm||!!target||paused||ended
 if(focus){let v=new T.Vector3(focus.x,2.22,focus.z).project(camera);if(v.z>1||Math.abs(v.x)>.96)$('#center').hidden=true;$('#center').style.top=clamp((1-v.y)*50-6,18,60)+'%';$('#center').style.left=clamp((1+v.x)*50,17,83)+'%'}
 $('#meter').hidden=!target||paused||ended;$('#pin').style.left=charge*100+'%'
 $('#money').textContent=loot;$('#heat').style.width=heat+'%';$('#heat').style.background=alarm?'#ff5945':'#ffb04a';$('#state').textContent=alarm?'CHASE • '+alarm.toFixed(1)+'s':'SUSPICION '+Math.round(heat)+'%'
 radar();renderer.render(scene,camera)
}
reset();let prev=performance.now()
function frame(now){let dt=clamp((now-prev)/1000,0,.1);prev=now;if(!paused&&!ended){let n=Math.max(1,Math.ceil(dt*60));for(let i=0;i<n&&!ended;i++)step(dt/n);display(dt)}requestAnimationFrame(frame)}
requestAnimationFrame(frame)

const map=document.createElement('canvas');map.width=380;map.height=290;map.style.cssText='position:absolute;inset:unset;right:3%;top:calc(4% + 86px);width:min(17vw,190px);border-radius:12px;border:1px solid #ffffff52;background:#102332db;z-index:0;pointer-events:none'
document.body.prepend(map);let ctx=map.getContext('2d')
function radar(){
 map.hidden=ended||paused
 ctx.setTransform(5.52,0,0,5.52,190,145);ctx.clearRect(-36,-28,72,56)
 function dot(a,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(a.x,a.z,r,0,tau);ctx.fill()}
 ctx.fillStyle='#829595';for(let o of obstacles)ctx.fillRect(o.x-o.w,o.z-o.d,o.w*2,o.d*2)
 for(let v of traffic){ctx.save();ctx.translate(v.x,v.z);ctx.rotate(-v.root.rotation.y);ctx.fillStyle='#d7e4e9';ctx.fillRect(-.67,-1.4,1.34,2.8);ctx.restore()}
 for(let l of lockers)dot(l,1.19,l.id===1?'#4edac3':'#b998ff')
 dot(gate,1.27,'#30e2a2')
 for(let a of folk)if(!a.paid)dot(a,.53,keys.q&&a.watching?'#ff8974':'#ffce61')
 if(investigation)dot(investigation,1.35,'#92f8f1')
 for(let a of cops){
 ctx.beginPath();ctx.moveTo(a.x,a.z);ctx.arc(a.x,a.z,blended?2:covered&&p.outfit===2?4.5:9,pi/2-a.angle-1.24,pi/2-a.angle+1.24);ctx.fillStyle=alarm?'#e55c4860':'#77acfd55';ctx.fill()
 dot(a,1.12,alarm?'#ff674f':'#72b1ff')}
 dot(p,1.56,'#152538');dot(p,1.1,'white');ctx.fillStyle='white';ctx.translate(p.x,p.z);ctx.rotate(-yaw);ctx.beginPath();ctx.moveTo(0,-3.1);ctx.lineTo(-.8,-1);ctx.lineTo(.8,-1);ctx.fill()
}


}
start().catch(e=>{console.error(e);$('#toast').textContent='Failed to load • '+e.message})