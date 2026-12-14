const fmt=n=>n.toLocaleString('ru-RU'), units=['','/мес.','/час']
let bag={},g=1
try{bag=JSON.parse(localStorage.aurion1||'{}')}catch{}
for(const id of Object.keys(bag||{})){
 if(id.startsWith('4-')&&!marketingIds.includes(id))delete bag[id]
}
try{quote(bag)}catch{bag={}}
function render(){
let k=keys.indexOf(location.hash.slice(1));if(k>=0){g=k;services.scrollIntoView()}
tabs.innerHTML=groups.map((n,i)=>`<button class="${i===g?'on':''}" onclick="location.hash='${keys[i]}'">${n}</button>`).join('')
list.innerHTML=data[g].map(([n,a,b,u=0,d],i)=>{
let id=g===4?marketingIds[i]:g+'-'+i
return (g===2&&i===8?'<h3>Ежемесячное обслуживание</h3>':'')+`<div class=row><div>${d?'<details><summary>'+n+'</summary><p>'+d+'</p></details>':n}</div><span class=price>${g===4||g===1||g===3&&u?'от ':''}${a?fmt(a)+(b?'–'+fmt(b)+(id==='2-6'?'+':''):'')+' ₽'+(id==='4-10'?' за пакет':units[u]):'Бесплатно'}</span><button class=add data-key="${id}"></button></div>`}).join('')
note.textContent=['Скидка на отдельные работы — от 10 до 20% при заказе от двух. В пакетах скидка уже учтена.','Итог зависит от структуры сайта и интеграций.','Откройте категорию, чтобы увидеть примеры. Цены ориентировочные.','Ведение Telegram-канала.','Рекламный бюджет оплачивается отдельно.'][g]
sync()}

function sync(){
try{localStorage.aurion1=JSON.stringify(bag)}catch{}
document.querySelectorAll('[data-key]').forEach(el=>{let id=el.dataset.key;el.classList.toggle('selected',!!bag[id]);el.textContent=bag[id]?'✓ Убрать':id.startsWith('c')?'+ В подборку':'+ В заказ';el.onclick=()=>change(id,bag[id]?-bag[id]:1)})
count.textContent=Object.values(bag).reduce((a,b)=>a+b,0);quick.hidden=!+count.textContent;quick.textContent='Заказ · '+count.textContent+' →'}
function change(id,v){if((bag[id]||0)+v>99)return;bag[id]=(bag[id]||0)+v;if(!bag[id])delete bag[id];sync();if(cart.open)showCart()}
function summaryText(x){
 const labels=['Разово','Ежемесячно','Консультация ('+x.lines.find(l=>l.u===2)?.q+' ч)']
 return x.total.map((v,i)=>v?labels[i]+' — '+(x.approx[i]?'от ':'')+fmt(v)+' ₽':'').filter(Boolean)
}
function showCart(){
 const x=quote(bag)
 items.innerHTML=x.lines.map(({id,name,q,a,u,example})=>`<div class="row"><div>${example?'<img class="mini" src="'+casesData[id.slice(2)][1]+'" alt="">':''}${name}</div>${example?'':(id.startsWith('4-')?'от ':'')+fmt(a*q)+' ₽'+(u===2?' за '+q+' ч':id==='4-10'?' ('+q+' пак.)':units[u])}<span class=qty><button onclick="change('${id}',-1)">${example?'Убрать':'−'}</button>${example?'':q+'<button onclick="change(\''+id+'\',1)">+</button>'}</span></div>`).join('')
 if(!x.lines.length)items.innerHTML='<p>Выберите услуги, добавьте примеры из кейсов или расскажите о своей задаче.</p>'
 if(x.save)items.innerHTML+='<p>Скидка '+fmt(x.save)+' ₽</p>'
 summaryText(x).forEach(s=>items.innerHTML+='<h3>'+s+'</h3>')
 if(x.lines.some(l=>!l.example))items.innerHTML+='<p>Суммы рассчитаны по нижней границе цен. Рекламный бюджет оплачивается отдельно.</p>'
 items.innerHTML+='<div class="actions"><button class="cta" onclick="openBrief()">Обсудить проект →</button><a href="#services" onclick="cart.close()">Выбрать услуги</a></div>'
 if(!cart.open)cart.showModal()
}
render();initCases()
