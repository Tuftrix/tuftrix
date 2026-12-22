// The gallery photograph supplies both the traced pattern and the finished pile.
const canvas=q('#loom'),ctx=canvas.getContext('2d'),story=q('#story')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const W=1400, mid=W/2, radius=590
canvas.width=canvas.height=W
function layer(){
 const c=document.createElement('canvas')
 c.width=c.height=W
 return c.getContext('2d')
}
const cloth=layer(),pile=layer(),guide=layer()
const source=new Image()
let ready=false
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
function line(g,color,width,...p){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath()
 for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
 g.stroke()
}
function metal(g,x,y,w,h,stops){
 let fill=g.createLinearGradient(x,y,x,y+h)
 stops.forEach((s,i)=>fill.addColorStop(i/(stops.length-1),s))
 g.fillStyle=fill;g.fillRect(x,y,w,h)
}
const chrome=['#565558','#fffdf0','#adb0b0','#454048','#b3b2a7']
function bolt(g,x,y,r){
 g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#363035';g.fill()
 g.beginPath();g.arc(x-1,y-1,r*.8,0,7);g.fillStyle='#dad4be';g.fill()
 line(g,'#494449',2,x-r*.5,y+r*.4,x+r*.4,y-r*.5)
}
function prepare(){
 const g=cloth
 g.fillStyle='#ebddc5';g.fillRect(50,50,1300,1300)
 for(let n=60;n<1340;n+=5){
  line(g,'#96714d48',1.6,n,60,n,1340)
  line(g,'#835e4344',1,60,n,1340,n)
  line(g,'#fff9ddaf',1,n+2,60,n+2,1340)
 }
 g.save();g.translate(mid,mid)
 for(let n=0;n<4;n++){
  metal(g,-663,-663,1326,55,['#f7cc90','#bc7546','#de9b61','#9c5031','#603023'])
  for(let j=0;j<65;j++){
   const x=Math.random()*1320-660,y=-659+Math.random()*44
   line(g,'#763d2544',Math.random()*2,x,y,Math.min(660,x+Math.random()*560),y+Math.random()*3)
  }
  for(let x=-581;x<600;x+=22)bolt(g,x,-618,4)
  metal(g,-662,-663,91,27,chrome);bolt(g,-642,-649,9);bolt(g,-590,-649,7)
  g.rotate(Math.PI/2)
 }
 g.restore()
 // Calibrated against the 3024px square original, avoiding the floor and fabric tag.
 pile.save();pile.beginPath();pile.arc(mid,mid,radius,0,Math.PI*2);pile.clip()
 pile.drawImage(source,20/520*source.width,26/520*source.height,474/520*source.width,471/520*source.height,110,110,1180,1180)
 pile.restore()
 pile.beginPath();pile.arc(mid,mid,radius-4,0,7);pile.strokeStyle='#17161b';pile.lineWidth=13;pile.stroke()
 for(let i=0;i<10000;i++){
  let a=i*.002,r=radius+Math.random()*5
  line(pile,'#16151ade',1.5,mid+(radius-4)*Math.cos(a),mid+(radius-4)*Math.sin(a),mid+r*Math.cos(a),mid+r*Math.sin(a))
 }
 const raw=pile.getImageData(0,0,W,W),pixels=raw.data
 // Thin ink contours on the open weave. Leave all photographic texture in the final layer.
 for(let i=0;i<pixels.length;i+=4){
  let lum=(pixels[i]+2*pixels[i+1]+pixels[i+2])/4
  let edge=Math.abs(lum-pixels[i+16])+Math.abs(lum-pixels[i+W*16])
  pixels[i+3]=pixels[i+3]*Math.min(.68,(lum<48?.38:.035)+Math.max(0,edge-125)/350)
  pixels[i]=73;pixels[i+1]=39;pixels[i+2]=46
 }
 guide.putImageData(raw,0,0)
 ready=true;schedule()
}
function gun(x,y,t){
 const g=ctx,angle=Math.atan2(mid-y,mid-x)
 g.save();g.translate(x,y);g.rotate(angle);g.scale(.94,.94)
 g.shadowColor='#26131c80';g.shadowBlur=16;g.shadowOffsetY=12
 g.fillStyle='#26232a';g.fillRect(104,-42,228,84)
 g.shadowColor='transparent'
 metal(g,0,-6,119,12,chrome)
 metal(g,15,-19,116,8,chrome);metal(g,11,10,130,8,chrome)
 metal(g,62,-27,18,55,chrome)
 metal(g,109,-44,145,88,['#f99f52','#ee6238','#b02e18','#681621'])
 for(let i=0;i<5;i++)line(g,'#632421',6,128+i*12,-23,121+i*12,19)
 metal(g,252,-48,76,96,['#39343a','#62606a','#17161b','#2e272a'])
 metal(g,330,-32,20,64,chrome)
 g.save();g.translate(254,30);g.rotate(1.32)
 metal(g,0,-26,123,52,['#353138','#554648','#241f25'])
 for(let i=0;i<7;i++)line(g,'#19171b',4,39+i*10,-21,39+i*10,21)
 g.restore()
 bolt(g,112,0,8);bolt(g,227,-23,8);bolt(g,227,23,8)
 g.fillStyle='#fff1da';g.font='italic 20px Georgia';g.fillText('Tuftrix',181,9)
 g.beginPath();g.moveTo(3,0);g.bezierCurveTo(53,-29,100,-70,234,-60)
 g.bezierCurveTo(430,-48,350+Math.sin(t*12)*180,-480,1450,-480)
 g.strokeStyle='#4e2119';g.lineWidth=9;g.stroke();g.strokeStyle='#ffc480';g.lineWidth=5;g.stroke()
 g.restore()
}
function draw(t){
 const g=ctx
 g.clearRect(0,0,W,W)
 const end=smooth((t-.81)/.15)
 g.globalAlpha=1-end;g.drawImage(cloth.canvas,0,0);g.drawImage(guide.canvas,0,0);g.globalAlpha=1
 const progress=clamp((t-.055)/.76)
 const steps=42,pos=progress*steps,row=Math.floor(pos),h=1180/steps,y=110+h*row
 const span=Math.sqrt(Math.max(0,radius**2-(y+h/2-mid)**2))
 const x=mid+span*(row%2?1:-1)*Math.cos(Math.PI*(pos-row))
 g.save()
 if(progress<1){
    // A fringe of uneven loop tips follows the working row.
  g.beginPath();g.moveTo(0,0)
  for(let a=0;a<=W;a+=2){
   const length=(row%2?a-x:x-a)
   const fuzz=3*Math.sin(a*13)+2*Math.sin(a*31.4)+1.8*Math.cos(a*.74)
   g.lineTo(a,y+fuzz+h*smooth(.5+length/22))
  }
  g.lineTo(W,0);g.closePath()
  g.clip()
 }
 g.drawImage(pile.canvas,0,0);g.restore()
 if(progress>0&&progress<1)gun(x,y+h/2,t)
 canvas.style.transform='perspective(1400px) rotateX('+((1-end)*(12+5*Math.sin(t*6)))+'deg) rotateZ('+((1-end)*(-6+10*t))+'deg) scale('+(1+end*.12)+')'
}
let queued=false,last=-1,target=0,shown=null
function render(){
 queued=false
 q('#thread').style.transform='scaleX('+scrollY/(document.documentElement.scrollHeight-innerHeight)+')'
 const box=story.getBoundingClientRect()
 if(!ready)return
 const mobile=innerWidth<=730
 target=reduced.matches?1:clamp((innerHeight*.27-box.top)/(box.height-innerHeight*(mobile ? .86 : .70)))
 if(shown===null||reduced.matches||box.bottom<0||box.top>innerHeight)shown=target
 const delta=target-shown
 shown=Math.abs(delta)<.00015?target:shown+delta*.13
 if(shown!==last){draw(shown);last=shown}
 if(shown!==target)schedule()
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(render)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule)
reduced.addEventListener('change',schedule)
source.onload=prepare
source.onerror=()=>{canvas.replaceWith(Object.assign(new Image(),{src:pic(0,2),alt:'Detail of the Charizard rug'}))}
source.src=pic(0,1)
schedule()
const grid=q('#pieces')
let active=0
function selectPiece(i){
 active=(i+10)%10
 q('#pieceName').textContent=title(active)
 q('#counter').textContent=String(active+1).padStart(2,'0')+' / 10'
 grid.querySelectorAll('button').forEach((el,j)=>el.setAttribute('aria-pressed',j===active))
 q('#views').innerHTML=[1,2,3].map(n=>'<button aria-label="Enlarge '+title(active)+' photo '+n+'"><img loading="lazy" src="'+pic(active,n)+'" alt="'+title(active)+' rug, view '+n+'"></button>').join('')
 q('#views').querySelectorAll('button').forEach((el,j)=>el.onclick=()=>openPic(active*3+j))
}
grid.innerHTML=names.map((_,i)=>'<button title="'+title(i)+'"><img loading="lazy" src="'+pic(i,1)+'" alt="'+title(i)+'"></button>').join('')
grid.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>selectPiece(i))
q('#prev').onclick=()=>selectPiece(active-1)
q('#next').onclick=()=>selectPiece(active+1)
selectPiece(0)
function swipe(el,fn){
 let start
 el.addEventListener('touchstart',e=>start=e.touches[0],{passive:true})
 el.addEventListener('touchend',e=>{
  if(!start)return
  let dx=start.clientX-e.changedTouches[0].clientX
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(start.clientY-e.changedTouches[0].clientY)*2)fn(Math.sign(dx))
  start=null
 },{passive:true})
}
swipe(q('#views'),n=>selectPiece(active+n))
swipe(q('dialog img'),move)
