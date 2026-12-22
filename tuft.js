// Local, precomputed paths from the studio's own rug. No source photo is needed at runtime.
(()=>{
const story=q('#story'),holder=q('#stage'),caption=q('#pass'),bar=q('#progress')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const yarn=['#17151c','#075465','#399dab','#ff8115','#ffcf29','#883722','#fff9ed']
const labels=['Black outlines','Deep teal','Wing highlights','Orange','Golden yellow','Chestnut','Ivory background']
const paths=[],stages=[],weights=[.25,.115,.06,.085,.155,.085,.25]
let total=0
for(const [i,[color,run]] of pattern.entries()){
 let start=paths.length
 for(let p of run)paths.push({x:p%216-107.5,y:107.5-Math.floor(p/216),color})
 stages.push({start,color,length:run.length,at:total,weight:weights[i]})
 total+=weights[i]
}
const clamp=n=>Math.min(1,Math.max(0,n))
const xy=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y)
const mix=(a,b,f)=>a+(b-a)*f
const grain=i=>((i*16807)%127)/127
const ground=document.createElement('canvas');ground.width=ground.height=1024
const paper=ground.getContext('2d')
paper.fillStyle='#edd6ae';paper.fillRect(0,0,1024,1024)
for(let i=0;i<1024;i+=4){
 paper.fillStyle='#63381935';paper.fillRect(i,0,1,1024);paper.fillRect(0,i,1024,1)
 paper.fillStyle='#ffffff70';paper.fillRect(i+1,0,1,1024)
}
for(let a of paths){
 paper.fillStyle=a.color===0?'#381627a6':yarn[a.color]+'35'
 paper.fillRect(512+4.5*a.x-2.25,512-4.5*a.y-2.25,4.6,4.6)
}
const frame=[
 [0,117,-1,242,7,8,'#bd7b4a'],[0,-117,-1,242,7,8,'#bb7043'],
 [-117,0,-1,7,228,8,'#d48b51'],[117,0,-1,7,228,8,'#d48b51']
]
for(let x of [-1,1])for(let y of [-1,1]){
 frame.push([110*x,117*y,3.6,20,6,1,'#c2a881'],[117*x,110*y,3.6,6,10,1,'#c2a881'])
}
const parts=[
 [0,0,5,1,1,10,'#e2e4ec'],[0,0,10,5,5,5,'#444451'],
 [-2,0,16,1,1,14,'#dadde4'],[2,0,16,1,1,14,'#dadde4'],
 [0,0,21,9,9,4,'#34333a'],[0,0,29,12,13,15,'#f3622e'],
 [0,0,38,13,14,6,'#272332'],[0,0,43,10,10,5,'#66616b'],
 [0,-10,32,8,16,9,'#22212b'],[0,-19,32,9,4,10,'#d84c28'],
 [0,-8,25,3,5,2,'#ffae50'],[0,7,32,3,3,13,'#b7bec7']
]
for(let i=0;i<5;i++)parts.push([0,6.6,24+2*i,7,.5,1,'#641b15'])
// The software renderer projects the same frame, needle and pile on browsers without WebGL.
function software(){
 const el=document.createElement('canvas');el.width=el.height=960
 const g=el.getContext('2d'),layer=document.createElement('canvas')
 layer.width=layer.height=1024
 const l=layer.getContext('2d')
 let filled=0
 l.drawImage(ground,0,0)
 function draw(n,tool,shade,t){
  if(n<filled){l.drawImage(ground,0,0);filled=0}
  for(;filled<n;filled++){
   const {x,y,color}=paths[filled],u=512+x*4.5,v=512-y*4.5
   l.fillStyle=yarn[color];l.fillRect(u-2.5,v-2.5,5.2,5.2)
   l.fillStyle='rgba(0,0,0,'+grain(filled)*.24+')';l.fillRect(u-2.4,v-2,4.7,3.8)
   l.fillStyle='#fff4';l.fillRect(u-2,v-2,1.3,3)
  }
  g.clearRect(0,0,960,960)
  g.save();g.translate(480,480);g.rotate(reduced.matches?0:(t-.5)*.19);g.scale(3.54,-3.54)
  const proj=(x,y,z)=>[x+z*.19,y*.93+z*.36]
  function block(part,offset=[0,0,0]){
   let [x,y,z,w,h,d,c]=part
   x+=offset[0];y+=offset[1];z+=offset[2]
   const face=(points,col)=>{g.beginPath();for(let p of points)g.lineTo(...p);g.closePath();g.fillStyle=col;g.fill()}
   let rect=a=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>proj(x+i*w/2,y+j*h/2,z+a*d/2))
   let a=rect(-1),b=rect(1)
   face([a[0],a[1],b[1],b[0]],'#522f29')
   face([a[0],a[3],b[3],b[0]],'#372332');face(b,c)
  }
  g.save();g.scale(1,-.93);g.drawImage(layer,-113.8,-113.8,227.6,227.6);g.restore()
  frame.forEach(p=>block(p))
  if(tool){
   for(let [x,y,z,w,h,d,c] of parts)block([x+z*.53,y,z,w,h,d,c],tool)
   g.beginPath();g.moveTo(...proj(tool[0]+17,tool[1]+8,tool[2]+36));g.bezierCurveTo(135,55,55,115,160,123);g.strokeStyle=shade;g.lineWidth=1.25;g.stroke()
  }
  g.restore()
 }
 return {el,draw}
}
function webgl(T){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 renderer.setSize(1024,1024,false)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,1,1200)
 camera.position.set(0,-112,430);camera.lookAt(0,0,0)
 const base=new T.Group();scene.add(base)
 const lamp=new T.DirectionalLight(0xfff2da,2.05);lamp.position.set(-100,180,270)
 scene.add(lamp,new T.HemisphereLight(0xfffaff,0xc59d8a,1.9))
 const cube=new T.BoxGeometry()
 function box(parent,[x,y,z,w,h,d,c]){
  const mesh=new T.Mesh(cube,new T.MeshStandardMaterial({color:c,roughness:.67}))
  mesh.scale.set(w,h,d);mesh.position.set(x,y,z);parent.add(mesh)
 }
 frame.forEach(p=>box(base,p))
 const tex=new T.CanvasTexture(ground);tex.colorSpace=T.SRGBColorSpace
 base.add(new T.Mesh(new T.PlaneGeometry(227.56,227.56),new T.MeshBasicMaterial({map:tex})))
 const pin=new T.InstancedMesh(new T.CylinderGeometry(.65,.65,.7,8),new T.MeshStandardMaterial({color:0xe1d3bb}),92)
 let k=0
 const obj=new T.Object3D()
 for(let i=-11;i<=11;i++)for(let side of [-1,1])for(let axis of [0,1]){
  obj.rotation.x=Math.PI/2;obj.position.set(axis?i*9.65:side*117,axis?side*117:i*9.65,4.1)
  obj.updateMatrix();pin.setMatrixAt(k++,obj.matrix)
 }
 base.add(pin)
 const tuft=new T.InstancedMesh(new T.CylinderGeometry(.58,.77,1,6),new T.MeshStandardMaterial({roughness:1,flatShading:true}),paths.length)
 const rgb=new T.Color()
 paths.forEach(({x,y,color},i)=>{
  const h=2.1+grain(i)*.68
  obj.position.set(x,y,h/2);obj.rotation.set(Math.PI/2+.15*(grain(i*17)-.5),grain(i*7),.1*(grain(i)-.5))
  obj.scale.set(1,h,1);obj.updateMatrix();tuft.setMatrixAt(i,obj.matrix)
  tuft.setColorAt(i,rgb.set(yarn[color]).multiplyScalar(.73+grain(i*37)*.37))
 })
 tuft.frustumCulled=false;base.add(tuft)
 const gun=new T.Group();base.add(gun);parts.forEach(p=>box(gun,p))
 gun.rotation.y=.74;gun.rotation.x=-.27
 const yarnLine=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:0xffffff}));base.add(yarnLine)
 const shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x30121a,transparent:true,opacity:.22}))
 shadow.scale.set(15,7,1);base.add(shadow)
 function draw(n,tool,shade,t){
  tuft.count=n
  base.rotation.z=reduced.matches?0:(t-.5)*.20
  base.rotation.x=reduced.matches?0:.24*Math.sin(Math.PI*t)
  shadow.visible=gun.visible=yarnLine.visible=!!tool
  if(tool){
   gun.position.set(...tool);gun.rotation.y=.88-.35*tool[0]/108
   shadow.position.set(tool[0]+6,tool[1]-2,3.1)
   gun.updateMatrix()
   let start=new T.Vector3(0,7,38).applyMatrix4(gun.matrix)
   let curve=new T.CubicBezierCurve3(start,start.clone().add(new T.Vector3(4,39,13)),new T.Vector3(63,120,18),new T.Vector3(157,120,32))
   yarnLine.geometry.dispose();yarnLine.geometry=new T.TubeGeometry(curve,24,.57,5,false);yarnLine.material.color.set(shade)
  }
  renderer.render(scene,camera)
 }
 return {el:renderer.domElement,draw}
}

let autoStart=0;let engine=software(),shown=0,goal=0,visible=false,raf=0,last=0,anchor=0,anchorTime=0
function paint(t){
 let i=stages.findLastIndex(s=>s.at<=t),s=stages[Math.max(0,i)]
 let pos=clamp((t-s.at)/s.weight)*(s.length-1),j=s.start+Math.floor(pos),f=pos%1
 let a=paths[j],b=paths[Math.min(j+1,paths.length-1)]
 let lift=xy(a,b)>2?Math.sin(f*Math.PI)*9:0
 let tool=t>=1?null:[mix(a.x,b.x,f),mix(a.y,b.y,f),2.2+lift+.35*Math.sin(pos*3)]
 engine.draw(j+1,tool,yarn[s.color],t)
 caption.textContent=t>=1?'Complete · 7 colours':(i+1)+' / 7   ·   '+labels[s.color]
 bar.style.width=100*t+'%'
}
function wake(){if(!raf)raf=requestAnimationFrame(tick)}
function tick(now){
 raf=0
 if(!visible)return
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(!reduced.matches)goal=Math.max(goal,Math.min(1,autoStart+(now-anchorTime)/59000))
 shown=reduced.matches?goal:mix(shown,goal,Math.min(1,dt*4))
 if(Math.abs(shown-goal)<.00012)shown=goal
 paint(shown)
 if(shown!==goal||(!reduced.matches&&shown<1))wake()
}
function scrollStory(){
 q('#thread').style.transform='scaleX('+scrollY/(document.documentElement.scrollHeight-innerHeight)+')'
 const box=story.getBoundingClientRect()
 visible=box.top<innerHeight*.78&&box.bottom>0
 if(!visible)return
 const next=clamp((innerHeight*.12-box.top)/(box.height-innerHeight*.97))
 if(Math.abs(next-anchor)>.00001||!anchorTime){
  goal=(!reduced.matches&&next>anchor)?Math.max(shown,next):next;anchor=next;autoStart=goal;anchorTime=performance.now()
 }
 wake()
}
function install(next){
 engine=next
 engine.el.setAttribute('aria-label','Charizard rug being tufted in seven colours')
 engine.el.setAttribute('role','img')
 paint(shown);holder.replaceChildren(engine.el)
}
install(engine);scrollStory()
addEventListener('scroll',scrollStory,{passive:true});addEventListener('resize',scrollStory)
reduced.addEventListener('change',scrollStory)
import('./three.module.min.js').then(T=>{
 const next=webgl(T)
 next.el.addEventListener('webglcontextlost',()=>install(software()))
 install(next)
}).catch(()=>install(software()))
})()
