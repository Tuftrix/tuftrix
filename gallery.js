const grid=q('#pieces')
let active=0
function selectPiece(i){
 active=(i+10)%10
 q('#pieceName').textContent=title(active)
 q('#counter').textContent=String(active+1).padStart(2,'0')+' / 10'
 grid.querySelectorAll('a').forEach((el,j)=>el.setAttribute('aria-current',j===active))
 q('#views').innerHTML=[1,2,3].map(n=>'<button aria-label="Enlarge '+title(active)+' photo '+n+'"><img loading="lazy" src="'+pic(active,n)+'" alt="'+title(active)+' rug, view '+n+'"></button>').join('')
 q('#views').querySelectorAll('button').forEach((el,j)=>el.onclick=()=>openPic(active*3+j))
}
grid.querySelectorAll('a').forEach((el,i)=>el.onclick=e=>{e.preventDefault();selectPiece(i)})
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
