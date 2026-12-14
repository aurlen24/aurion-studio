const $=id=>document.getElementById(id)
const nav=document.querySelector('nav')
function menu(open){nav.classList.toggle('open',open);$('burger').setAttribute('aria-expanded',open)}
$('burger').onclick=()=>menu(!nav.classList.contains('open'))
nav.addEventListener('click',e=>{if(e.target!==$('burger'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const featured=[0,1,8],labels=['заказов','записей','заявок']
let selected=0
function slide(dir){
 selected=(selected+dir+featured.length)%featured.length
 const [name,file,desc,m,a,b,url]=casesData[featured[selected]]
 $('featureTitle').textContent=name
 $('featureTitle').classList.toggle('long',name.length>7)
 $('featureText').textContent=desc
 $('delta').textContent='+'+Math.round((b-a)*100/a)+'%'
 $('featureStat').innerHTML=labels[selected]+' в месяц<br>с '+a+' до '+b
 $('host').textContent=new URL(url).hostname
 $('featureImg').src=file
 $('featureImg').alt='Сайт проекта '+name
 $('pageNo').textContent='0'+(selected+1)
 document.querySelector('.track div').style.transform='translateX('+selected*100+'%)'
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 for(const el of [$('featureImg'),document.querySelector('.feature-copy')])el.animate([{opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:280})
}
$('prev').onclick=()=>slide(-1)
$('next').onclick=()=>slide(1)
let start=0,swiped=false
$('projectPic').addEventListener('touchstart',e=>{start=e.touches[0].clientX;swiped=false},{passive:true})
$('projectPic').addEventListener('touchend',e=>{const diff=start-e.changedTouches[0].clientX;if(Math.abs(diff)>55){swiped=true;slide(Math.sign(diff));setTimeout(()=>swiped=false,400)}})
function openStudy(i){document.querySelector('.inspect[data-index="'+i+'"]').click()}
$('discuss').onclick=()=>openStudy(featured[selected])
$('projectPic').onclick=()=>{if(!swiped)openStudy(featured[selected])}
function route(){
 const h=location.hash
 if(h.startsWith('#case/')){
 const i=casesData.findIndex(x=>x[1]===h.slice(6)+'-top.webp')
 if(i>=0)openStudy(i)
 else $('cases').scrollIntoView()
 }else if(keys.includes(h.slice(1)))render()
 else if(h==='#request')openBrief()
 else if(h.length>1)$(h.slice(1))?.scrollIntoView()
}
onhashchange=route
const form=$('requestForm')
let ref=new URLSearchParams(location.search).get('ref')
try{if(ref===null)ref=sessionStorage.aurionRef||'';else sessionStorage.aurionRef=ref}catch{}
let ticket=null,previous=''
function openBrief(){
 if(cart.open)cart.close()
 const x=quote(bag)
 $('composition').textContent=[x.lines.map(l=>l.name+(l.q>1?' × '+l.q:'')).join(', '),...summaryText(x)].filter(Boolean).join(' · ')
 form.hidden=false;$('received').hidden=true
 if(!$('brief').open)$('brief').showModal()
}
form.onsubmit=async e=>{
 e.preventDefault()
 const button=form.querySelector('button'), values=new FormData(form)
 const name=values.get('client').trim(),contact=values.get('reply').trim(),note=values.get('idea').trim()
 const error=$('formError')
 if(!name||!validContact(contact)){error.textContent='Укажите имя и телефон с кодом страны, почту или Telegram в формате @username.';return}
 const snapshot=JSON.stringify({name,contact,note,ref,bag})
 if(previous!==snapshot){ticket=crypto.randomUUID();previous=snapshot}
 button.disabled=true;button.textContent='Сохраняем…';error.textContent=''
 try{
 const response=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:ticket,name,contact,note,ref,bag})})
 if(!response.ok)throw Error()
 const result=await response.json()
 if(!result.number)throw Error()
 form.hidden=true;$('received').hidden=false
 $('received').textContent='Заявка № '+result.number+' сохранена. Контакт для ответа — '+contact+'.'
 form.reset();bag={};sync();previous=''
 }catch{error.textContent='Не удалось подтвердить сохранение. Попробуйте ещё раз или напишите нам в Telegram.'}
 finally{button.disabled=false;button.textContent='Отправить заявку →'}
}
route()
