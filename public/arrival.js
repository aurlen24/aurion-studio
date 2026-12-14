(()=>{
 const scene=$('crater'),intro=$('welcome'),work=$('exhibit'),canvas=$('molten')
 const ctx=canvas.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)')
 const portrait=matchMedia('(max-width:700px),(max-aspect-ratio:4/5)')
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>x*x*(3-2*x)
 let w,h,split,shown=false,animating=false,frame=0,last=0,visible=true,startTime,particles=[]
 const rand=(a,b)=>a+Math.random()*(b-a)
 function resize(){
  w=scene.clientWidth;h=scene.clientHeight
  const d=Math.min(devicePixelRatio,1.5,2100/w)
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)
  const base=portrait.matches?[[.18,1],[.24,.963],[.29,.94],[.43,.93],[.51,.887],[.68,.78],[.83,.56],[.8,.33],[.92,.17],[.97,0]]:[[.592,1],[.618,.939],[.632,.929],[.64,.901],[.714,.888],[.739,.85],[.78,.78],[.832,.666],[.878,.47],[.89,.32],[.935,.21],[.98,.135],[1.04,0]]
  split=[]
  function segment(a,b,depth){
    if(depth===0){split.push(a);return}
    const m=[(a[0]+b[0])/2+rand(-1,1)*Math.min(.016,(a[1]-b[1])*.16),(a[1]+b[1])/2]
    segment(a,m,depth-1);segment(m,b,depth-1)
  }
  for(let i=1;i<base.length;i++)segment(base[i-1],base[i],4)
  split.push(base.at(-1))
 }
 const glow=document.createElement('canvas');glow.width=glow.height=80
 const g=glow.getContext('2d'),grad=g.createRadialGradient(40,40,0,40,40,40)
 ;[[0,'#ffecac'],[.08,'#ffb330'],[.28,'#ff58006e'],[1,'#ff450000']].forEach(([p,c])=>grad.addColorStop(p,c))
 g.fillStyle=grad;g.fillRect(0,0,80,80)
 function spark(x,y,power=1){
  if(particles.length>150)return
  particles.push({x,y,vx:rand(-30,30)*power,vy:rand(-70,-20)*power,r:rand(2,7),age:0,life:rand(.6,2.4)/power})
 }
 function light(x,y,size,a){
  ctx.globalAlpha=clamp(a);ctx.drawImage(glow,x-size,y-size,size*2,size*2)
 }
 function edge(points,power){
  ctx.beginPath()
  points.forEach(([x,y])=>ctx.lineTo(x,y))
  for(const [width,col] of [[22,'#ff36001a'],[8,'#ff650040'],[3.5,'#ff6400'],[1.2,'#fff5b4']]){
   ctx.globalAlpha=power;ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()
  }
 }
 function fracture(p){
  let a=[],b=[]
  for(const [x,y] of split){
   const f=clamp((p-(1-y)*.34)/.66),grow=smooth(f),gap=grow*Math.max(x,1-x)*1.13
   const l=(x-gap)*w,r=(x+gap)*w,Y=y*h
   a.push([l,Y]);b.push([r,Y])
   if(f>.03&&f<.85&&Math.random()<.028)spark(Math.random()<.5?l:r,Y,2)
  }
  const polygon=[...a,...b.reverse()].map(([x,y])=>x.toFixed(1)+'px '+y.toFixed(1)+'px').join(',')
  work.style.clipPath='polygon('+polygon+')'
  const intensity=Math.min(1,p*8,(1-p)*9)
  edge(a,intensity);edge(b,intensity)
 }
 function schedule(){
  if(!frame&&(visible||animating)&&(!still.matches||animating)&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 function paint(t){
  frame=0
  if(!animating&&t-last<31){schedule();return}
  const dt=Math.min(.05,(t-last)/1000);last=t
  ctx.clearRect(0,0,w,h)
  if(animating){
   const time=clamp((t-startTime)/1100)
   fracture(shown?1-time:time)
   if(time===1)finish()
  }else if(!shown){
   const pulse=clamp(.35+.2*Math.cos(t/900))
   for(let j=0;j<4;j++){
    const f=(t*.000075+j/4)%1,[x,y]=split[Math.floor(f*(split.length-1))]
    light(x*w,y*h,rand(14,22),pulse*Math.sin(f*Math.PI)*.65)
   }
   if(Math.random()<.38){const [x,y]=split[Math.floor(rand(0,split.length*.8))];spark(x*w,y*h)}
  }
  for(const s of particles){
   s.age+=dt;s.x+=dt*(s.vx+Math.sin(s.age*4)*10);s.y+=dt*s.vy
   light(s.x,s.y,s.r,Math.sin(Math.PI*s.age/s.life)*.94)
  }
  particles=particles.filter(s=>s.age<s.life)
  ctx.globalAlpha=1
  if(!shown||animating||particles.length)schedule()
 }
 function finish(){
  shown=!shown;animating=false;work.style.clipPath=''
  intro.inert=shown;work.inert=!shown
  intro.style.visibility=shown?'hidden':'visible'
  work.style.visibility=shown?'visible':'hidden'
  work.style.zIndex=shown?'3':'1'
  if(scene.contains(document.activeElement)||document.activeElement===document.body)$(shown?'discuss':'explore').focus({preventScroll:true})
  schedule()
 }
 function flip(i){
  if(animating)return
  if(i!==undefined)slide(i-selected)
  animating=true;startTime=performance.now()
  if(still.matches){finish();return}
  work.style.visibility='visible';intro.style.visibility='visible';work.style.zIndex='3'
  fracture(shown?1:0);schedule()
 }
 function explore(i){
  if(animating||shown)return
  if(scene.getBoundingClientRect().top<-10)scrollTo({top:0,behavior:'instant'})
  flip(i)
 }
 $('explore').onclick=()=>explore(0)
 $('backHome').onclick=()=>flip()
 nav.querySelector('.logo').addEventListener('click',()=>{if(shown)flip()})
 document.querySelectorAll('.ticks button').forEach((el,i)=>{
  if(i)el.onclick=()=>explore(i-1)
  else el.onclick=()=>{if(!still.matches)for(let k=0;k<55;k++)spark(w*.59,h*.98,2.6)}
 })
 let down
 intro.addEventListener('touchstart',e=>{down=e.touches[0]},{passive:true})
 intro.addEventListener('touchend',e=>{const end=e.changedTouches[0];if(down&&down.clientX-end.clientX>60&&Math.abs(down.clientY-end.clientY)<40)explore(0)},{passive:true})
 new ResizeObserver(resize).observe(scene)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;scene.classList.toggle('paused',!visible);schedule()}).observe(scene)
 document.addEventListener('visibilitychange',schedule)
 still.onchange=()=>{ctx.clearRect(0,0,w,h);schedule()}
 resize();schedule()
})()
