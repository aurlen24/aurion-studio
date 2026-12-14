(()=>{
 const rail=document.querySelector('.team'),cards=[...rail.children],n=cards.length
 const nav=document.querySelector('#crewNav'),modal=document.querySelector('#bio')
 let current=0
 const name=i=>cards[i].querySelector('h3').textContent+' — '+cards[i].querySelector('span').textContent
 function controls(container,step,select){
  container.append(document.getElementById('crewArrows').content.cloneNode(true))
  const ticks=container.querySelector('.crew-ticks')
  const [prev,next]=container.querySelectorAll('.crew-arrow')
  prev.onclick=()=>step(-1)
  next.onclick=()=>step(1)
  return (count,current)=>{
   if(ticks.children.length!==count){
    ticks.replaceChildren()
    for(let i=0;i<count;i++){
     const button=document.createElement('button')
     button.type='button'
     button.setAttribute('aria-label',name(i))
     button.onclick=()=>select(i)
     ticks.append(button)
    }
   }
   for(const tick of ticks.children){
    if(tick===ticks.children[current])tick.setAttribute('aria-current','true')
    else tick.removeAttribute('aria-current')
   }
  }
 }
 const markRail=controls(nav,slide,i=>move(stops[i]))
 const markBio=controls(modal.querySelector('.crew-controls'),dir=>show(current+dir),show)
 const end=()=>rail.scrollWidth-rail.clientWidth
 const move=x=>rail.scrollTo({left:Math.max(0,Math.min(end(),x)),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 let stops=[],active=-1
 function update(){
  const x=rail.scrollLeft
  const closest=stops.reduce((best,pos,i)=>Math.abs(pos-x)<Math.abs(stops[best]-x)?i:best,0)
  if(closest!==active){
   active=closest
   markRail(stops.length,active)
  }
 }
 function measure(){
  const last=end()
  stops=cards.map(card=>card.offsetLeft).filter(x=>x<last-2).concat(last)
  nav.hidden=stops.length===1
  active=-1
  update()
 }
 rail.addEventListener('scroll',update,{passive:true})
 new ResizeObserver(measure).observe(rail)
 measure()
 function slide(dir){
  move(stops[(active+dir+stops.length)%stops.length])
 }
 let drag=null
 rail.onpointerdown=e=>{
  if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,left:rail.scrollLeft}
 }
 rail.onpointermove=e=>{
  if(!drag||!e.buttons)return
  const dx=drag.x-e.clientX
  if(!drag.active&&Math.abs(dx)<6)return
  if(!drag.active){rail.setPointerCapture(e.pointerId);rail.classList.add('dragging');drag.active=true}
  rail.scrollLeft=drag.left+dx
 }
 function release(){drag=null;rail.classList.remove('dragging')}
 rail.onpointerup=rail.onpointercancel=rail.onlostpointercapture=release
 rail.onpointerleave=()=>{if(!drag?.active)release()}
 function show(i){
  current=(i+n)%n
  const card=cards[current]
  modal.querySelector('img').src=card.querySelector('img').src
  modal.querySelector('small').textContent=card.querySelector('span').textContent
  modal.querySelector('h2').textContent=card.querySelector('h3').textContent
  modal.querySelectorAll('p').forEach((el,k)=>el.textContent=card.querySelector(k?'[hidden]':'p').textContent)
  markBio(n,current)
  if(!modal.open)modal.showModal()
  modal.querySelector('.bio-text').scrollTop=0
 }
 cards.forEach((card,i)=>card.querySelector('button').onclick=()=>show(i))
 modal.onclick=e=>{if(e.target===modal||e.target.closest('.bio-close'))modal.close()}
 modal.onclose=()=>{
  const card=cards[current]
  card.querySelector('button').focus({preventScroll:true})
  if(card.offsetLeft<rail.scrollLeft-1||card.offsetLeft+card.offsetWidth>rail.scrollLeft+rail.clientWidth+1)move(card.offsetLeft)
 }
 let touch
 modal.ontouchstart=e=>{touch=e.touches[0]}
 modal.ontouchend=e=>{
  if(!touch)return
  const t=e.changedTouches[0],dx=touch.clientX-t.clientX
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(touch.clientY-t.clientY)*2)show(current+Math.sign(dx))
  touch=null
 }
 document.querySelector('#about').addEventListener('keydown',e=>{
  const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
  if(!dir)return
  e.preventDefault()
  if(modal.open)show(current+dir)
  else if(rail.contains(e.target)){
   const index=cards.indexOf(e.target.closest('figure'))+dir
   cards[index]?.querySelector('button').focus({preventScroll:true})
   if(cards[index])move(cards[index].offsetLeft)
  }else slide(dir)
 })
})()
