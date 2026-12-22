// Project individual strands onto a tilted loom. Draw only as the scroll position changes.
const canvas=q('#loom'),ctx=canvas.getContext('2d'),story=q('#story')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const colors=['#f7bc73','#ffeaac','#ed7148','#b33736','#632139','#211d37']
const rows=84,cols=100,tufts=[]
for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
 const x=i/cols,y=j/rows
 let c=(x-.65)**2+((y-.34)*.84)**2<.024?1:0
 if(y>.44+.1*Math.sin(6*x+4))c=2
 if(y>.53+.12*Math.sin(6*x))c=3
 if(y>.71+.12*Math.cos(5*x+1))c=4
 if(y>.87+.09*Math.sin(7*x+1))c=5
 tufts.push({x:i-49.5,y:j-41.5,c,r:Math.random(),s:Math.random(),order:j*cols+(j%2?99-i:i)})
}
const clamp=x=>Math.max(0,Math.min(1,x))
function draw(t){
 const a=-.35+.55*t,ca=Math.cos(a),sa=Math.sin(a),tilt=.92-.35*Math.sin(t*Math.PI)
 const depth=Math.sqrt(1-tilt*tilt)
 function pt(x,y,z=0){
  let u=x*ca-y*sa,v=y*ca+x*sa,k=7.3/(1-(v*depth+z*tilt)/350)
  return [550+u*k,521+(v*tilt-z*depth)*k]
 }
 function line(pts,color,w){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath()
  for(let p of pts)ctx.lineTo(...p)
  ctx.stroke()
 }
 ctx.clearRect(0,0,1100,1050)
 ctx.lineJoin=ctx.lineCap='round'
 let corners=[[-52,-44],[52,-44],[52,44],[-52,44],[-52,-44]]
 let rim=corners.map(p=>pt(...p))
 ctx.shadowColor='#18041199';ctx.shadowBlur=52;ctx.shadowOffsetY=43
 line(rim,'#ce915d',32);ctx.fillStyle='#edddbf';ctx.fill()
 ctx.shadowColor='transparent';ctx.shadowOffsetY=ctx.shadowBlur=0
 line(rim,'#ffce91',18)
 for(let i=-50;i<=50;i++)line([pt(i,-42),pt(i,42)],'#a7825940',1)
 for(let j=-42;j<=42;j++)line([pt(-50,j),pt(50,j)],'#a7825950',1)
 const end=Math.floor(clamp((t-.03)/.83)*tufts.length)
 let tip
 for(const {x,y,c,r,s,order} of tufts){
  const [u,v]=pt(x,y)
  if(order>=end){ctx.fillStyle=colors[c]+'55';ctx.fillRect(u-3,v-3,6,6);continue}
  const [h,k]=pt(x+(r-.5)*.7,y,2+s*1.2)
  ctx.fillStyle='#462022';ctx.fillRect(u-4,v-4,8,8)
  ctx.fillStyle=colors[c];ctx.fillRect(h-4.6,k-4,9.2,9+v-k)
  ctx.fillStyle='rgba(42,10,12,'+r*.22+')';ctx.fillRect(h-4,k-3,7,11)
  ctx.fillStyle='rgba(255,251,222,'+s*.52+')';ctx.fillRect(h-3,k-3,2,6)
  if(order===end-1)tip=[h,k]
 }
 if(tip&&t<.86){
  const [x,y]=tip
  ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-90,y-190,920,330,1120,90)
  ctx.strokeStyle='#ffcc79';ctx.lineWidth=6;ctx.stroke()
  line([tip,[x+63,y-88]],'#514b54',17)
  line([tip,[x+63,y-88]],'#e9e8e1',9)
  line([[x+49,y-69],[x+105,y-145]],'#351626',55)
  line([[x+49,y-69],[x+105,y-145]],'#ec7039',44)
  line([[x+45,y-83],[x+89,y-144]],'#ffb26c',6)
 }
}
let queued=false,last=-1,animate=!reduced.matches
function toggleMotion(on){
 animate=on
 q('#motion').textContent=on?'Pause animation':'Enable scroll animation'
 schedule()
}
q('#motion').onclick=()=>toggleMotion(!animate)
toggleMotion(animate)
function render(){
 queued=false
 q('#thread').style.transform='scaleX('+scrollY/(document.documentElement.scrollHeight-innerHeight)+')'
 let box=story.getBoundingClientRect(),t=!animate?1:clamp((innerHeight*.42-box.top)/(box.height-innerHeight*.28))
 let step=Math.round(t*300)
 if(step!==last){last=step;draw(step/300)}
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(render)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduced.addEventListener('change',()=>toggleMotion(!reduced.matches));render()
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

