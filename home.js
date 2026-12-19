const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],dlg=$('dialog'),film=$('video')
const data=[
['Морская техника','sea','Морская ледостойкая платформа','750 кг пара в час','Для работы на платформе разработана электрическая установка «Гейзер-750АЗП (М)». Проект 2019–2021 годов.','morskoe-napravlenie'],
['Нефтегазовая отрасль','oil','Буровые установки','Пар для обогрева оборудования','На буровых пар используют для технологических процессов и обогрева оборудования на месте эксплуатации.','neftegazovaja-promyshlennost'],
['Атомная отрасль','atom','Сосновый Бор · 2024','Перегрев пара для НИТИ','«Гейзер-800АЗП» для НИТИ им. Александрова производит 800 кг пара в час. Установка оснащена тиристорным регулятором напряжения.','atomnaja-promyshlennost'],
['Фармацевтика','med','Иркутск · 2019','Пар для «Фармасинтеза»','ТЭНовая установка «Гейзер 300Т-ПТ-02» мощностью 300 кВт производит до 400 кг пара в час. Исполнение для закрытых помещений.','farmacevticheskaja-promyshlennost'],
['Пищевая отрасль','food','Москва · 2019','Две установки для BIMBO','На предприятии группы BIMBO установлены два парогенератора «Гейзер 945 АЗП» на базе 12 котлов ТЭП60 каждый.','pishhevaja-promyshlennost'],
['Производство ЭВВ','plant','Промышленное оборудование','Пар и горячая вода','«Электрум» поставляет предприятиям отрасли парогенерирующее и водонагревательное оборудование.','proizvodstvo-promyshlennyh-evv']]
const photos={sea:'assets/sea-header5-scaled.webp',oil:'assets/oil-headers2-scaled.webp',atom:'assets/oil-header-1-scaled.webp',med:'assets/med-header-scaled.webp',food:'assets/food-headers-scaled.webp',plant:'assets/plant-daylight.webp'}
const sectorIcons=[
 '<path d="M3 13l9-4 9 4-3 5M6 18l-3-5m4-2V6h10v5M12 6V3m0 6v8M2 20q2 2 5 0t5 0 5 0 5 0"/>',
 '<path d="M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM8.5 14a4 4 0 0 0 3 3.5"/>',
 '<circle cx="12" cy="12" r="1" fill="currentColor"/>'+[0,60,120].map(a=>`<ellipse cx="12" cy="12" rx="10.8" ry="4.3" transform="rotate(${a} 12 12)"/>`).join(''),
 '<path d="M9 3h6m-5 0v7L4 19q-1 2 1 2h14q2 0 1-2l-6-9V3M7 15h10"/>',
 '<path d="M12 22V9m0 1Q7 6 12 2q5 4 0 8Zm0 5Q5 15 5 8q7 1 7 7Zm0 0q7 0 7-7-7 1-7 7Zm0 6q-7 0-7-6 7 1 7 6Zm0 0q7 0 7-6-7 1-7 6Z"/>',
 '<path d="M3 21V4h4l1 9 6-4v4l7-4v12ZM7 17h1m4 0h1m4 0h1"/>'
]
const equipmentIcons=[
 'M14 2 4 14h7l-1 8 10-13h-7z',
 'M4 3v15a2 2 0 0 0 4 0V6a2 2 0 0 1 4 0v12a2 2 0 0 0 4 0V6a2 2 0 0 1 4 0v15',
 'M3 5h4m4 0h10M3 12h10m4 0h4M3 19h4m4 0h10M7 3h4v4H7zM13 10h4v4h-4zM7 17h4v4H7z',
 'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM9 15h6m-3-3v6',
 'M3 20h18M6 16c5-5-5-7 0-12m6 12c5-5-5-7 0-12m6 12c5-5-5-7 0-12',
 'M3 4h18l-7 9v6l-4 2v-8zM7 8h10',
 'M3 5h18v14H3zM6 19v2m12-2v2M7 9v6m5-6v6m5-6v6',
 'M2 20V7l10-4 10 4v13zM9 20v-9h6v9M5 11v3m14-3v3',
 'M4 3h16v18H4zM8 7h8m-8 4h2m4 0h2m-8 4h2m4 0h2'
].map(path=>`<path d="${path}"/>`)
function setupPanel(root,names,icons,render){
 const menu=root.querySelector('.sectors'), select=root.querySelector('select')
 menu.innerHTML=names.map((name,i)=>`<button><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${icons[i]}</svg>${name}</button>`).join('')
 const buttons=[...menu.children]
 function choose(i){
   select.selectedIndex=i
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
   render(i)
 }
 buttons.forEach((button,i)=>{
   select.add(new Option(names[i],i))
   button.onclick=()=>choose(i)
 })
 select.onchange=()=>choose(select.selectedIndex)
 select.parentElement.hidden=false
 choose(0)
}
const equipment=all('#catalog article')
setupPanel($('#catalog'),equipment.map(el=>el.dataset.name),equipmentIcons,i=>{
 equipment.forEach((el,j)=>el.hidden=j!==i)
})
function sector(i){
 const panel=$('#projects .case')
 const prior=panel.querySelector('img:not(.previous)')
 if(prior && prior.getAttribute('src')===photos[data[i][1]])return
 const d=data[i]
 panel.innerHTML=`<div class="case-photo"><img loading="lazy" alt="" src="${photos[d[1]]}"></div><div class="case-copy"><div class="label">${d[2]}</div><h3>${d[3]}</h3><p>${d[4]}</p><a href="./${d[5]}/">Подробнее об отрасли</a></div>`
 if(prior && !matchMedia('(prefers-reduced-motion: reduce)').matches){
   const fresh=panel.querySelector('img')
   fresh.loading='eager'
   prior.className='previous'
   fresh.after(prior)
   panel.querySelector('.case-copy').classList.add('switching')
   const finish=()=>{
     if(!panel.contains(prior))return
     prior.style.opacity='0'
     setTimeout(()=>prior.remove(),550)
   }
   fresh.decode().then(finish,finish)
 }
}
setupPanel($('#projects'),data.map(d=>d[0]),sectorIcons,sector)
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false)}
function popup(s){$('#body').innerHTML=s;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function ask(subject){
 if(dlg.open)dlg.close()
 openLetter(subject)
}
const models=[[100,135,1],[160,216,1],[200,270,1],[400,540,1],[30,40,2],[60,81,2],[90,121,2],[120,162,2],[180,243,2]]
$('#pick').onsubmit=e=>{
 e.preventDefault()
 let n=Number($('input').value),kind=$('#pick select').selectedIndex
 const list=models.filter(([k,v,t])=>v>=n&&(!kind||kind===t)).sort((a,b)=>a[1]-b[1])
 let s='<h2>От '+n+' кг/ч сухого пара</h2><p>'+(list.length?'Серийные модели с указанной или большей производительностью. Подбор предварительный. Уточните давление, параметры воды и электропитания у инженера.':'Среди девяти серийных моделей нет совпадений. Запросите индивидуальный подбор.')+'</p>'
 for(let [k,v,t] of list){let name='Гейзер-'+k+(t===2?'Т':'');s+='<div class="result"><h3>'+name+'</h3><p>'+v+' кг/ч · '+k+' кВт · '+(t===1?'Электродный':'ТЭНовый')+'</p><a class="more" href="./katalog/'+(k===160?'parogenerator-ehlektrodnyj/gejzer-160/':(t===1?'parogenerator-ehlektrodnyj':'tjenovye-parogeneratory')+'/#info1')+'">Характеристики</a></div>'}
 popup(s+'<button class="btn" id="request">Запросить подбор</button>')
 $('#request').onclick=()=>ask('Подбор парогенератора от '+n+' кг/ч'+(kind?' · '+$('#pick select').value:''))
}

const factory=$('#factory'), pause=$('#pause'), expand=$('#expand')
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)')
motionPreference.addEventListener('change',syncPlayback)
let inView=false,manualPause=false,started=false
function reflectPlayback(){
 pause.textContent=film.paused?'▶':'Ⅱ'
 pause.setAttribute('aria-label',film.paused?'Воспроизвести видео':'Приостановить видео')
}
function syncPlayback(){
 if(document.hidden||!inView||manualPause||dlg.open){film.pause();return}
 if((motionPreference.matches||navigator.connection?.saveData)&&!started){film.pause();return}
 if(!film.src)film.src=film.dataset.src
 film.play().catch(reflectPlayback)
}
pause.onclick=()=>{
 manualPause=!film.paused
 started=true
 inView=true
 syncPlayback()
}
film.onplay=film.onpause=reflectPlayback
new IntersectionObserver(([entry])=>{
 inView=entry.intersectionRatio>=.25
 syncPlayback()
},{threshold:[0,.25]}).observe(factory)
document.addEventListener('visibilitychange',syncPlayback)
expand.onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen()
 else if(factory.requestFullscreen)await factory.requestFullscreen()
 else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen()
}
if(!document.fullscreenEnabled&&!film.webkitEnterFullscreen)expand.hidden=true
document.addEventListener('fullscreenchange',()=>expand.setAttribute('aria-label',document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран'))

const stops=all('.tour-list button')
const images=stops.map(button=>button.querySelector('img'))
const stage=$('.tour-zoom img'), story=$('.tour-story')
let selected=0
function tour(index){
 selected=index%stops.length
 const button=stops[selected], img=images[selected]
 stops.forEach((item,i)=>item.setAttribute('aria-pressed',i===selected))
 stage.src=img.src
 stage.alt=img.alt
 story.querySelector('.label').textContent=String(selected+1).padStart(2,'0')+' / '+String(stops.length).padStart(2,'0')
 story.querySelector('h3').textContent=button.dataset.title
 story.querySelector('p').textContent=button.dataset.text
 $('.tour-next').textContent=selected===stops.length-1?'К началу':'Далее'
}
stops.forEach((button,i)=>button.onclick=()=>tour(i))
$('.tour-next').onclick=()=>tour(selected+1)
tour(0)
let current=0
function photo(i){
 current=(i+images.length)%images.length
 const item=images[current]
 $('#body').innerHTML='<img alt=""><div class="row"><button aria-label="Предыдущая фотография">Назад</button><span aria-live="polite"></span><button aria-label="Следующая фотография">Далее</button></div>'
 $('#body img').src=item.src
 $('#body img').alt=item.alt
 $('#body span').textContent=(current+1)+' / '+images.length+' · '+item.alt
 $('#body button').onclick=()=>photo(current-1)
 $('#body button:last-child').onclick=()=>photo(current+1)
}
$('.tour-zoom').onclick=()=>{
 dlg.classList.add('viewer')
 photo(selected)
 dlg.showModal()
 syncPlayback()
}
dlg.addEventListener('keydown',e=>{
 if(!dlg.classList.contains('viewer'))return
 if(e.key==='ArrowRight')photo(current+1)
 if(e.key==='ArrowLeft')photo(current-1)
})
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
dlg.addEventListener('close',()=>{if(dlg.classList.contains('viewer'))tour(current);dlg.classList.remove('viewer');syncPlayback()})
film.addEventListener('playing',()=>film.classList.add('ready'),{once:true})
$('.play').addEventListener('click',()=>{manualPause=false;started=true;if(inView)syncPlayback()})

const destinations = document.querySelectorAll('.destinations button')
const directionsMap = document.querySelector('#warehouse iframe')
const routeLink = document.querySelector('#warehouse .btn')
for (const place of destinations) {
  place.addEventListener('click', () => {
    if (place.getAttribute('aria-pressed') === 'true') return
    const {point, zoom, title} = place.dataset
    const [lat, lon] = point.split(',')
    const center = lon + ',' + lat
    for (const item of destinations) item.setAttribute('aria-pressed', String(item === place))
    directionsMap.title = title
    directionsMap.src = 'https://yandex.ru/map-widget/v1/?' + new URLSearchParams({ll:center, z:zoom, pt:center+',pm2blm'})
    routeLink.href = 'https://yandex.ru/maps/?' + new URLSearchParams({rtext:'~'+point, rtt:'auto'})
    routeLink.setAttribute('aria-label', 'Построить маршрут — ' + title)
  })
}
