const displayOrder=[3, 2, 4, 0, 5, 1, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const journeys=[
'Меню → Выбор блюд → Оформление доставки',
'Услуга → Выбор мастера → Запись',
'Услуги клиники → Выбор врача → Запись на приём',
'Каталог посуды → Формат и тираж → Запрос цены',
'Проекты домов → Комплектация → Заявка на расчёт',
'Коллекции ванн → Выбор модели → Заказ',
'Виды потолков → Примеры работ → Вызов замерщика',
'Направления → Выбор тура → Запрос на подбор',
'Программа тура → Даты поездки → Заявка на участие',
'Каталог техники → Условия аренды → Запрос машины',
'Вид дров → Объём и адрес → Заказ доставки',
'Тип учреждения → Формат питания → Запрос предложения',
'Апартаменты → Даты проживания → Бронирование',
'Вид продукции → Формат и тираж → Запрос расчёта',
'Тип обработки → Площадь помещения → Вызов специалиста',
'Квартиры → Даты и условия → Бронирование',
'Примеры выступлений → Формат события → Запрос даты',
'Номера → Количество гостей → Бронирование',
'Цель обучения → Формат занятий → Запись на урок',
'Тема консультации → Формат встречи → Запись'
]
function initCases(){
 const root=document.querySelector('#cases'), grid=root.querySelector('.works')
 const tabs=[...root.querySelectorAll('.filters button')]
 const more=root.querySelector('#allWorks'), modal=document.querySelector('#study')
 const panel=document.querySelector('#studyBody'), empty=root.querySelector('#pending')
 const growth=(a,b)=>'+'+Math.round((b-a)*100/a)+'%'
 const link=url=>`<a href="${url}" target="_blank" rel="noopener">Открыть сайт ↗</a>`
 const save=i=>`<button class="add" data-key="c-${i}">+ В подборку</button>`
 const cover=([n,f,t,m,a,b,url,tag])=>`<div class="screen"><div class="bar"><span>${new URL(url).hostname.replace(/^xn--.*/,n)}</span><b>${tag}</b></div><img loading="lazy" src="${f}" alt="Главная страница проекта ${n}"></div>`
 grid.innerHTML=displayOrder.map(i=>{
 const row=casesData[i], [n,f,t,m,a,b,url]=row
 return `<div class="work" hidden><button class="inspect" data-index="${i}" aria-label="Разбор проекта ${n}">${cover(row)}<span class="workTitle">${n}</span><span class="niche">${t}</span><span class="result">${m} за месяц <strong>${a} → ${b}</strong><b>${growth(a,b)}</b></span></button><div class="actions"><button data-index="${i}">Смотреть разбор</button>${link(url)}${save(i)}</div></div>`
 }).join('')
 sync()

 const industry=document.querySelector('#industry')
 for(const tag of [...new Set(casesData.map(c=>c[7]))].sort((a,b)=>a.localeCompare(b,'ru')))industry.add(new Option(tag,tag))
 const previewLimit=2
 let full=false
 function filter(){
 let n=0
 Array.from(grid.children).forEach((el,j)=>{
 const match=!industry.value||casesData[displayOrder[j]][7]===industry.value
 if(match)n++
 el.hidden=!match||(!full&&n>previewLimit)
 })
 more.hidden=n<=previewLimit
 more.setAttribute("aria-expanded",String(full))
 more.textContent=full?'Свернуть ↑':'Показать кейсы ↓'
 }
 filter()
 industry.onchange=()=>{full=false;filter()}
 more.onclick=()=>{full=!full;filter();if(!full)root.scrollIntoView()}
  tabs.forEach((tab,k)=>{
 tab.setAttribute('aria-pressed',String(k===0))
 tab.onclick=()=>{
 tabs.forEach(el=>el.setAttribute('aria-pressed',String(el===tab)))
 root.querySelector('#webWorks').hidden=k!==0
 empty.hidden=k===0
 empty.querySelector('p').textContent=tab.textContent+' — кейсы готовятся к публикации.'
 empty.querySelector('button').onclick=()=>location.hash=['web','bots','design','marketing'][k]
 }})
 grid.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-index]')
 if(!trigger)return
 const i=+trigger.dataset.index,row=casesData[i],[n,f,t,m,a,b,url]=row
 panel.innerHTML=`${cover(row)}<div class="analysis"><small>Aurion Studio / Сайты</small><h2 id="studyTitle">${n}</h2><p>${t}</p><h4>${m} за месяц</h4><div class="metrics"><div>До запуска<strong>${a}</strong></div><div>После<strong>${b}</strong></div><div>Рост<strong>${growth(a,b)}</strong></div></div><p class="footnote">По данным клиента, на ${b-a} больше за месяц.</p><h4>Путь клиента</h4><ol>${journeys[i].split(' → ').map(x=>'<li>'+x+'</li>').join('')}</ol><div class="actions">${link(url)}${save(i)}</div><button class="cta">Хочу похожий проект →</button></div>`
 panel.querySelector('.cta').onclick=()=>{if(!bag['c-'+i])change('c-'+i,1);modal.close();showCart()}
 sync();modal.showModal();modal.scrollTop=0;history.replaceState(null,'','#case/'+f.replace('-top.webp',''))
 })
 modal.onclose=()=>{if(location.hash.startsWith('#case/'))history.replaceState(null,'','#cases')}
 modal.onclick=e=>{if(e.target===modal)modal.close()}
}
