const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],dlg=$('dialog'),film=$('video')
const data=[
['Морская техника','sea','Морская ледостойкая платформа','750 кг пара в час','Для работы на платформе разработана электрическая установка «Гейзер-750АЗП (М)». Проект 2019–2021 годов.','morskoe-napravlenie'],
['Нефтегазовая отрасль','oil','Буровые установки','Пар для обогрева оборудования','На буровых пар используют для технологических процессов и обогрева оборудования на месте эксплуатации.','neftegazovaja-promyshlennost'],
['Атомная отрасль','atom','Сосновый Бор · 2024','Перегрев пара для НИТИ','«Гейзер-800АЗП» для НИТИ им. Александрова производит 800 кг пара в час. Установка оснащена тиристорным регулятором напряжения.','atomnaja-promyshlennost'],
['Фармацевтика','med','Иркутск · 2019','Пар для «Фармасинтеза»','ТЭНовая установка «Гейзер 300Т-ПТ-02» мощностью 300 кВт производит до 400 кг пара в час. Исполнение для закрытых помещений.','farmacevticheskaja-promyshlennost'],
['Пищевая отрасль','food','Москва · 2019','Две установки для BIMBO','На предприятии группы BIMBO установлены два парогенератора «Гейзер 945 АЗП» на базе 12 котлов ТЭП60 каждый.','pishhevaja-promyshlennost'],
['Производство ЭВВ','plant','Промышленное оборудование','Пар и горячая вода','«Электрум» поставляет предприятиям отрасли парогенерирующее и водонагревательное оборудование.','proizvodstvo-promyshlennyh-evv']]
const photos={sea:'assets/sea-main.webp',oil:'assets/oil-headers2-scaled.webp',atom:'assets/atomic-main.webp',med:'assets/med-header-scaled.webp',food:'assets/food-headers-scaled.webp',plant:'assets/plant-daylight.webp'}
$('.sectors').innerHTML=data.map((d,i)=>'<button onclick="sector('+i+')">'+d[0]+'</button>').join('')
$('.sectorSelect select').innerHTML=data.map((d,i)=>'<option value="'+i+'">'+d[0]+'</option>').join('')
function sector(i){
 $('.sectorSelect select').value=i
 all('.sectors button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 const panel=$('.case')
 const prior=panel.querySelector('img:not(.previous)')
 if(prior && prior.getAttribute('src')===photos[data[i][1]])return
 let d=data[i];$('.case').innerHTML='<img loading="lazy" alt="" src="'+photos[d[1]]+'"><div class="label">'+d[2]+'</div><h2>'+d[3]+'</h2><p>'+d[4]+'</p><a class="arr" href="./'+d[5]+'/">Подробнее об отрасли</a>'
 if(prior && !matchMedia('(prefers-reduced-motion: reduce)').matches){
   const fresh=panel.querySelector('img')
   fresh.loading='eager'
   prior.className='previous'
   panel.append(prior)
   panel.classList.add('switching')
   const finish=()=>{
     if(!panel.contains(prior))return
     prior.style.opacity='0'
     setTimeout(()=>prior.remove(),550)
   }
   fresh.decode().then(finish,finish)
 }
}
sector(0)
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
 for(let [k,v,t] of list){let name='Гейзер-'+k+(t===2?'Т':'');s+='<div class="result"><h3>'+name+'</h3><p>'+v+' кг/ч · '+k+' кВт · '+(t===1?'Электродный':'ТЭНовый')+'</p><a class="more" href="./katalog/'+(t===1?'parogenerator-ehlektrodnyj':'tjenovye-parogeneratory')+'/#info1">Характеристики →</a></div>'}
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

const images=all('.gallery img')
let current=0
function photo(i){
 current=(i+images.length)%images.length
 const item=images[current]
 $('#body').innerHTML='<img alt=""><div class="row"><button aria-label="Предыдущая фотография">←</button><span aria-live="polite"></span><button aria-label="Следующая фотография">→</button></div>'
 $('#body img').src=item.src
 $('#body img').alt=item.alt
 $('#body span').textContent=(current+1)+' / '+images.length+' · '+item.alt
 $('#body button').onclick=()=>photo(current-1)
 $('#body button:last-child').onclick=()=>photo(current+1)
}
images.forEach((img,i)=>img.parentElement.onclick=()=>{
 dlg.classList.add('viewer')
 photo(i)
 dlg.showModal()
 syncPlayback()
})
dlg.addEventListener('keydown',e=>{
 if(!dlg.classList.contains('viewer'))return
 if(e.key==='ArrowRight')photo(current+1)
 if(e.key==='ArrowLeft')photo(current-1)
})
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
dlg.addEventListener('close',()=>{dlg.classList.remove('viewer');syncPlayback()})
film.addEventListener('playing',()=>film.classList.add('ready'),{once:true})
$('.play').addEventListener('click',()=>{manualPause=false;started=true;if(inView)syncPlayback()})
